"""Recreate aggregate EDA and within-pathway research figures without exporting records."""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from cohorts import cohort, FILES, ROOT, HERE, clean_measurements
from experiment import write_json


def profile():
    files = [ROOT / f for f in FILES.values()] + list((ROOT/"dataset").rglob("*.csv"))
    profiles = {}
    for f in sorted(set(files)):
        frame = pd.read_csv(f)
        cols = {}
        for col in frame:
            a = frame[col]
            cols[col] = {"type":str(a.dtype),"missing":int(a.isna().sum()),"distinct":int(a.nunique()),
                         "zero":int((a==0).sum())}
            if pd.api.types.is_numeric_dtype(a):
                cols[col]["quartiles"] = a.quantile([0,.25,.5,.75,1]).tolist()
        numeric=frame.select_dtypes("number").corr().abs()
        high=[(a,b,float(numeric.loc[a,b])) for i,a in enumerate(numeric) for b in numeric.columns[i+1:] if numeric.loc[a,b]>.85]
        target=next((c for c in ["Outcome","diabetic","condition","outcome"] if c in frame),None)
        groups=frame.groupby([c for c in frame if c!=target],dropna=False)[target].nunique() if target else None
        profiles[f.relative_to(ROOT).as_posix()]={"rows":len(frame),"columns":cols,
                "class_counts":frame[target].value_counts().to_dict() if target else {},
                "duplicate_rows":int(frame.duplicated().sum()),"conflicting_feature_groups":int((groups>1).sum()) if target else None,
                "high_absolute_correlations":high}
    write_json(HERE/"dataset_profiles.json",profiles)


def make_figures():
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    out=HERE/"figures"
    out.mkdir(exist_ok=True)
    for path in FILES:
        x,y,_,_=cohort(path)
        x=clean_measurements(x)
        r=json.loads((HERE/"results"/(path+".json")).read_text())
        names=list(x.columns)
        fig,axes=plt.subplots(2,2,figsize=(12,9),layout="constrained")
        axes[0,0].bar(["negative","positive"],np.bincount(y),color=["#426080","#b25e32"])
        axes[0,0].set_ylabel("Development rows")
        axes[0,1].barh(names,x.isna().mean()*100,color="#426080")
        axes[0,1].set_xlabel("Missing after fixed parsing (%)")
        ax=axes[1,0];heat=ax.imshow(x.corr(),vmin=-1,vmax=1,cmap="RdBu_r")
        ax.set_xticks(range(len(names)),names,rotation=70,ha="right",fontsize=7)
        ax.set_yticks(range(len(names)),names,fontsize=7);fig.colorbar(heat,ax=ax,shrink=.65)
        age=x["Age" if path=="pima" else "age"];bins=np.arange(15,91,5)
        for label in [0,1]:
            axes[1,1].hist(age[y==label],bins=bins,histtype="step",label=f"label {label}",lw=2)
        axes[1,1].set(xlabel="Age (years)",ylabel="Rows");axes[1,1].legend()
        fig.suptitle(f"{path} • development sample (n={len(y)})")
        fig.savefig(out/(path+"_data.png"),dpi=130);plt.close(fig)
        fig,axes=plt.subplots((len(names)+3)//4,4,figsize=(13,2.5*((len(names)+3)//4)),layout="constrained")
        for ax,col in zip(axes.flat,names):
            for label in [0,1]:
                ax.hist(x.loc[y==label,col].dropna(),bins=np.histogram_bin_edges(x[col].dropna(),bins=12),
                        histtype="step",label=f"label {label}",lw=1.5)
            ax.set_title(col,fontsize=9);ax.set_ylabel("Rows")
        for ax in list(axes.flat)[len(names):]:ax.set_visible(False)
        axes.flat[0].legend(fontsize=7);fig.suptitle(f"{path} • observed feature distributions by label")
        fig.savefig(out/(path+"_features.png"),dpi=120);plt.close(fig)
        fig,axes=plt.subplots(2,3,figsize=(13,8),layout="constrained")
        for family,result in r["families"].items():
            d=result["diagnostics"]
            for ax,key in [(axes[0,0],"roc"),(axes[0,1],"pr")]:
                a,b=np.asarray(d[key]).T;ax.plot(a,b,label=family)
            axes[0,2].plot([b["mean_score"] for b in d["bins"]],[b["observed"] for b in d["bins"]],".-",label=family)
            axes[1,0].plot(range(1,6),[v["validation"]["ap"] for v in result["folds"]],".-",label=family)
        axes[0,0].set(xlabel="False-positive rate",ylabel="Sensitivity");axes[0,0].legend(fontsize=8)
        axes[0,1].set(xlabel="Recall",ylabel="Precision");axes[0,1].axhline(y.mean(),ls=":",color="#444")
        axes[0,2].plot([0,1],[0,1],"k:");axes[0,2].set(xlabel="Mean score",ylabel="Observed proportion")
        axes[1,0].set(xlabel="Outer fold",ylabel="Average precision")
        result=r["families"]["spline"];v=result["metrics"]
        cm=np.array([[v["tn"],v["fp"]],[v["fn"],v["tp"]]])
        axes[1,1].imshow(cm,cmap="Blues");axes[1,1].set(xlabel="Spline classification",ylabel="Actual label",xticks=[0,1],yticks=[0,1])
        for (i,j),n in np.ndenumerate(cm):axes[1,1].text(j,i,str(n),ha="center",va="center",color="white" if n>cm.max()/2 else "black")
        sweep=result["diagnostics"]["threshold_sweep"]
        for key in ["fp","fn"]:axes[1,2].plot([v["cutoff"] for v in sweep],[v[key] for v in sweep],label=key.upper())
        axes[1,2].set(xlabel="Exploratory spline cutoff",ylabel="Cases");axes[1,2].legend()
        fig.suptitle(f"{path} • outer-fold evaluation (n={len(y)})")
        fig.savefig(out/(path+"_validation.png"),dpi=130);plt.close(fig)
    fig,ax=plt.subplots(figsize=(6,3.3),layout="constrained")
    for i,label in enumerate(["before","after"]):
        data=json.loads((HERE/f"slots_{label}.json").read_text())
        bars=ax.bar(np.arange(3)+(i-.5)*.35,[data[k+"_ms"] for k in ["p50","p95","p99"]],.35,label=label)
        ax.bar_label(bars,fmt="%.1f",fontsize=8)
    ax.set(xticks=[0,1,2],xticklabels=["median","p95","p99"],ylabel="TestClient round trip (ms)",title="Available appointment slots • 100 requests per run")
    ax.legend();fig.savefig(out/"slots_latency.png",dpi=140);plt.close(fig)


if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--plot-libs",type=Path)
    opts=args.parse_args()
    if opts.plot_libs:sys.path.append(str(opts.plot_libs))
    profile()
    make_figures()
