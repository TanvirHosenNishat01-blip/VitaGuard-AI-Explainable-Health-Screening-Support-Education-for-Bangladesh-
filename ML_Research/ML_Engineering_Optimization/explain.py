"""Outer-fold permutation and missing-measurement sensitivity; aggregate outputs only."""
import json
import numpy as np
from sklearn.metrics import average_precision_score
from threadpoolctl import threadpool_limits
from cohorts import cohort, FILES, HERE, design, MODEL_FEATURES, CONTINUOUS
from experiment import folds, SEED, candidate, write_json


def explain(name):
    x,y,g,_=cohort(name)
    ref=json.loads((HERE/"results"/(name+".json")).read_text())["families"]["spline"]
    columns=[c for c in x if c not in ("pulse_pressure","high_bp")]
    values={c:[] for c in columns}
    missing=[]
    for k,(tr,va) in enumerate(folds(y,g,5)):
        params=ref["folds"][k]["selected"]
        model=candidate(name,x.columns,"spline",params["C"],params["weight"]).fit(x.iloc[tr],y[tr])
        obs=x.iloc[va]
        base=model.predict_proba(obs)[:,1]
        ap=average_precision_score(y[va],base)
        rng=np.random.default_rng(SEED+k)
        for col in columns:
            losses=[]
            for _ in range(3):
                changed=obs.copy()
                changed[col]=rng.permutation(changed[col])
                if name=="diabd":
                    changed=design(changed,MODEL_FEATURES)
                losses.append(ap-average_precision_score(y[va],model.predict_proba(changed)[:,1]))
            values[col].append(np.mean(losses))
        if name=="pima":
            changed=obs.copy()
            changed["Insulin"]=0
            perturbed=model.predict_proba(changed)[:,1]
            missing.append({"fold":k,"mean_abs_raw_score_change":float(np.mean(np.abs(perturbed-base))),
                            "ap_change":float(average_precision_score(y[va],perturbed)-ap)})
    return {"permutation_ap_drop_by_fold":values,"pima_insulin_unavailable":missing}


if __name__=="__main__":
    with threadpool_limits(limits=1):
        write_json(HERE/"explanations.json",{name:explain(name) for name in FILES})
