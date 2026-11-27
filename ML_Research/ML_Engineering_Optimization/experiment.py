"""Run the registered, CPU-only, development-fold experiment. Outputs contain aggregates only."""
import argparse
import hashlib
import json
import time
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from scipy.special import logit
from sklearn import metrics as m
from sklearn.base import clone
from sklearn.calibration import calibration_curve
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, SplineTransformer, StandardScaler
from threadpoolctl import threadpool_limits

from cohorts import HERE, ROOT, TARGET, FILES, CONTINUOUS, clean_measurements, cohort

CFG = json.loads((HERE / "protocol.json").read_text())
SEED = CFG["seed"]


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, allow_nan=False, default=lambda v: v.item()), encoding="utf8")


def folds(y, groups, count):
    result = list(StratifiedGroupKFold(count, shuffle=True, random_state=SEED).split(y, y, groups))
    for train, valid in result:
        assert not set(groups[train]).intersection(groups[valid])
        assert len(np.unique(y[train])) == len(np.unique(y[valid])) == 2
    return result


def candidate(path, columns, family, c, weight):
    numeric = CONTINUOUS[path]
    remaining = [s for s in columns if s not in numeric]
    numeric_steps = [SimpleImputer(strategy="median")]
    if family == "spline":
        numeric_steps.append(SplineTransformer(n_knots=4, degree=2, include_bias=False))
    numeric_steps.append(StandardScaler())
    other = (OneHotEncoder(handle_unknown="ignore", sparse_output=False) if path == "cleveland" else StandardScaler())
    transform = ColumnTransformer([("numeric", make_pipeline(*numeric_steps), numeric),
                                   ("other", make_pipeline(SimpleImputer(strategy="most_frequent"), other), remaining)])
    return make_pipeline(FunctionTransformer(clean_measurements), transform,
                         LogisticRegression(C=c, class_weight=weight, max_iter=1000, random_state=SEED))


def fit_rule(path, x, y, groups, family):
    splits = folds(y, groups, CFG["inner_folds"])
    history = []
    best = None
    for c in CFG["C"]:
        for weight in CFG["class_weight"]:
            model = candidate(path, x.columns, family, c, weight)
            start = time.perf_counter()
            inner = cross_val_predict(model, x, y, cv=splits, method="predict_proba")[:, 1]
            ap = m.average_precision_score(y, inner)
            history.append(dict(C=c, weight=weight, ap=ap, seconds=time.perf_counter()-start))
            if best is None or ap > best[0]:
                best = ap, model, inner, {"C": c, "weight": weight}
    _, model, inner, params = best
    calibration = LogisticRegression(C=1000, max_iter=1000).fit(as_logits(inner), y)
    adjusted = calibration.predict_proba(as_logits(inner))[:, 1]
    precision, recall, thresholds = m.precision_recall_curve(y, adjusted)
    f2 = 5 * precision[:-1] * recall[:-1] / np.maximum(4 * precision[:-1] + recall[:-1], 1e-12)
    cutoff = float(thresholds[np.flatnonzero(f2 == f2.max())[-1]])
    return model.fit(x, y), calibration, cutoff, history, params


def as_logits(values):
    return logit(np.clip(values, 1e-7, 1-1e-7)).reshape(-1, 1)


def stats(y, p, flagged):
    tn, fp, fn, tp = m.confusion_matrix(y, flagged, labels=[0, 1]).ravel()
    def rate(a,b):
        return a/b if b else None
    return dict(n=len(y), positive=int(sum(y)), tn=tn, fp=fp, fn=fn, tp=tp, accuracy=m.accuracy_score(y, flagged),
                balanced_accuracy=m.balanced_accuracy_score(y, flagged), precision=rate(tp,tp+fp),
                recall=rate(tp,tp+fn), specificity=rate(tn,tn+fp), npv=rate(tn,tn+fn), fpr=rate(fp,fp+tn),
                fnr=rate(fn,fn+tp), f1=m.f1_score(y,flagged,zero_division=0), f2=m.fbeta_score(y,flagged,beta=2,zero_division=0),
                mcc=m.matthews_corrcoef(y,flagged), ap=m.average_precision_score(y,p), auc=m.roc_auc_score(y,p),
                brier=m.brier_score_loss(y,p), log_loss=m.log_loss(y,p,labels=[0,1]))


def diagnostics(y,p):
    bins = []
    for subset in np.array_split(np.argsort(p, kind="stable"), 10):
        bins.append({"n":len(subset),"mean_score":p[subset].mean(),"observed":y[subset].mean()})
    intercept_model = LogisticRegression(C=1e6, max_iter=1000).fit(as_logits(p), y)
    fpr,tpr,_ = m.roc_curve(y,p)
    precision,recall,_ = m.precision_recall_curve(y,p)
    def sample(a,b):
        ix=np.unique(np.linspace(0,len(a)-1,min(101,len(a)),dtype=int))
        return np.column_stack((a[ix],b[ix])).tolist()
    return dict(bins=bins,ece=sum(b["n"]*abs(b["mean_score"]-b["observed"]) for b in bins)/len(y),
                slope=intercept_model.coef_[0,0],intercept=intercept_model.intercept_[0],roc=sample(fpr,tpr),
                pr=sample(recall,precision), threshold_sweep=[{"cutoff":t,"fp":int(sum((p>=t)&(y==0))),
                "fn":int(sum((p<t)&(y==1)))} for t in np.arange(.05,1,.05)])


def reference(path):
    if path == "diabd":
        return clone(joblib.load(ROOT/"backend/app/ml_models/bd_diabetes.joblib")["model"]).set_params(n_jobs=1)
    if path == "cleveland":
        return make_pipeline(StandardScaler(), clone(joblib.load(ROOT/"backend/app/ml_models/cardio_model.joblib")))
    return None


def evaluate(path, out):
    x,y,g,partition = cohort(path)
    outer=folds(y,g,CFG["outer_folds"])
    result={"partition":partition,"columns":list(x.columns),"families":{}}
    all_p={}
    for family in ["dummy","reference","linear","spline"]:
        if family=="reference" and path=="pima":
            continue
        p=np.empty(len(y)); raw=np.empty(len(y)); flags=np.empty(len(y), dtype=bool)
        records=[]
        for fold,(tr,va) in enumerate(outer):
            history=[];params={}
            if family in ("linear","spline"):
                model,cal,cut,history,params=fit_rule(path,x.iloc[tr],y[tr],g[tr],family)
                raw[va]=model.predict_proba(x.iloc[va])[:,1]
                p[va]=cal.predict_proba(as_logits(raw[va]))[:,1]
            else:
                model=DummyClassifier(strategy="prior") if family=="dummy" else reference(path)
                model.fit(x.iloc[tr],y[tr])
                raw[va]=p[va]=model.predict_proba(x.iloc[va])[:,1]
                cut=.51 if family=="reference" and path=="diabd" else .5
            flags[va]=p[va]>=cut
            records.append({"fold":fold,"cutoff":cut,"trials":history,"selected":params,"validation":stats(y[va],p[va],flags[va])})
        all_p[family]=p
        group_stats={}
        age=x["Age" if path=="pima" else "age"]
        masks={"age_under_41":age<=40,"age_41_plus":age>40}
        if "sex" in x:
            masks.update({f"sex_code_{v}":x.sex==v for v in sorted(x.sex.unique())})
        for name,mask in masks.items():
            count=int(mask.sum());positive=int(y[mask].sum())
            group_stats[name]={"n":count,"positive":positive,"metrics":stats(y[mask],p[mask],flags[mask]) if min(positive,count-positive)>=10 else None}
        result["families"][family]=dict(metrics=stats(y,p,flags),folds=records,subgroups=group_stats,
            raw_brier=m.brier_score_loss(y,raw),diagnostics=diagnostics(y,p),near_cutoff_fraction=float(np.mean([
            abs(p[i]-records[k]["cutoff"])<.025 for k,(_,idx) in enumerate(outer) for i in idx])))
    # Paired group bootstrap conditions on fitted out-of-fold scores.
    rng=np.random.default_rng(SEED)
    groups,idx=np.unique(g,return_inverse=True)
    diffs=[]
    for _ in range(500):
        weights=np.bincount(rng.integers(len(groups),size=len(groups)),minlength=len(groups))[idx]
        if len(np.unique(y[weights>0]))<2:continue
        diffs.append(m.average_precision_score(y,all_p["spline"],sample_weight=weights)-
                     m.average_precision_score(y,all_p["linear"],sample_weight=weights))
    result["spline_minus_linear_ap_ci95"]=np.quantile(diffs,[.025,.975]).tolist()
    model,cal,cut,hist,params=fit_rule(path,x,y,g,"spline")
    artifact=out/(path+"_offline.joblib")
    joblib.dump({"estimator":model,"calibrator":cal,"threshold":cut,"features":list(x.columns),
                 "pathway":path,"context":"offline development research"},artifact)
    loaded=joblib.load(artifact)
    assert np.array_equal(loaded["estimator"].predict_proba(x.iloc[:8]),model.predict_proba(x.iloc[:8]))
    result["artifact"]={"sha256":hashlib.sha256(artifact.read_bytes()).hexdigest(),"threshold":cut,
                        "params":params,"full_development_trials":hist}
    write_json(out/(path+".json"),result)


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("output",type=Path,help="New output directory; never overwrites an earlier run")
    out=parser.parse_args().output
    out.mkdir(parents=True,exist_ok=False)
    with threadpool_limits(limits=1):
        for name in FILES:
            evaluate(name,out)
            print(name,"complete",flush=True)
