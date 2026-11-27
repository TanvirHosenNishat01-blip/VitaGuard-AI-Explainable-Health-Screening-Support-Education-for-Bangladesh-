"""Development-only age ablation and aggregate error analysis."""
from pathlib import Path
import json
import sys
import numpy as np
from scipy.stats import binomtest
from threadpoolctl import threadpool_limits
HERE = Path(__file__).resolve().parent
PREV = HERE.parent / "ML_Engineering_Optimization"
sys.path.insert(0, str(PREV))
from cohorts import cohort, CONTINUOUS
from experiment import folds, fit_rule, as_logits, stats, diagnostics, write_json

def describe(frame):
    return {k: {"q25_median_q75":frame[k].quantile([.25,.5,.75]).tolist(),
                "missing":int(frame[k].isna().sum())} for k in frame}

def summarize(y,p,flag):
    m=stats(y,p,flag)
    ci=binomtest(int(m["tp"]), int(m["positive"])).proportion_ci(method="wilson")
    return {**m,"wilson_recall":[ci.low,ci.high],"mean_score":p.mean(),"observed":y.mean(),
            "positive_score_quartiles":np.quantile(p[y==1],[.25,.5,.75]).tolist(),
            "negative_score_quartiles":np.quantile(p[y==0],[.25,.5,.75]).tolist()}

def run():
    x,y,groups,_=cohort("diabd")
    younger=x.age.to_numpy()<=40
    output={}
    for omit in (False,True):
        inputs=x.drop(columns="age") if omit else x
        key="without_age" if omit else "original"
        CONTINUOUS[key]=[c for c in CONTINUOUS["diabd"] if c in inputs]
        p=np.zeros(len(y)); flags=np.zeros(len(y),dtype=bool); records=[]
        for train,valid in folds(y,groups,5):
            model,cal,cut,_,params=fit_rule(key,inputs.iloc[train],y[train],groups[train],"spline")
            p[valid]=cal.predict_proba(as_logits(model.predict_proba(inputs.iloc[valid])[:,1]))[:,1]
            flags[valid]=p[valid]>=cut
            row={"cutoff":cut,"params":params}
            for group,mask in [("younger",younger),("older",~younger)]:
                tr=train[mask[train]];va=valid[mask[valid]]
                row[group]={"train_n":len(tr),"train_positive":sum(y[tr]),"validation":summarize(y[va],p[va],flags[va])}
            records.append(row)
        result={"folds":records,"overall":summarize(y,p,flags),"groups":{},"thresholds":[]}
        for group,mask in [("younger",younger),("older",~younger)]:
            result["groups"][group]={"summary":summarize(y[mask],p[mask],flags[mask]),
                "calibration":diagnostics(y[mask],p[mask]),"features":describe(x[mask]),
                "missed_features":describe(x[mask & (y==1) & ~flags]),"detected_features":describe(x[mask & (y==1) & flags])}
        for cut in [.03,.05,.07,.10,.15]:
            m=stats(y,p,p>=cut)
            result["thresholds"].append({"cutoff":cut,**m,"younger_recall":float((p[younger & (y==1)]>=cut).mean()),
                "older_recall":float((p[~younger & (y==1)]>=cut).mean()),
                "referrals_per_1000_at_3_6_10_percent":[1000*(q*m["recall"]+(1-q)*m["fpr"]) for q in [.03,.06,.10]]})
        output[key]=result
    prior=json.loads((PREV/"results/diabd.json").read_text())["families"]["spline"]["metrics"]
    for metric in ["ap","tp","fp","tn","fn","brier"]:
        np.testing.assert_allclose(output["original"]["overall"][metric],prior[metric])
    write_json(HERE/"age_results.json",output)

if __name__=="__main__":
    with threadpool_limits(limits=1):run()
