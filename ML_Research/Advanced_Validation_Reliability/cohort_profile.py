"""Aggregate age representation and co-occurrence; no patient predictions exported."""
import sys
from pathlib import Path
import pandas as pd
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/"ML_Engineering_Optimization"))
from cohorts import cohort,ROOT,FILES
from experiment import write_json
x,y,g,_=cohort("diabd")
raw=pd.read_csv(ROOT/FILES["diabd"])
result={}
for name,young in [("younger",True),("older",False)]:
    sub=x.loc[(x.age<=40)==young].copy()
    sub["label"]=y[sub.index]
    sub["fingerprint"]=g[sub.index]
    raw_age=pd.to_numeric(raw.age,errors="coerce")
    source=raw.loc[raw_age.notna() & ((raw_age<=40)==young)]
    groups=sub.groupby("fingerprint")
    result[name]={"raw_n":len(source),"raw_missing":source.isna().sum().to_dict(),
        "development_age_counts":sub.age.value_counts().sort_index().to_dict(),
        "label_by_feature":{col:sub.groupby(col).label.agg(["count","sum","mean"]).to_dict("index")
                            for col in ["family_diabetes","high_bp","sex"]},
        "repeated_input_groups":int((groups.size()>1).sum()),
        "conflicting_label_groups":int((groups.label.nunique()>1).sum())}
write_json(HERE/"cohort_profile.json",result)
