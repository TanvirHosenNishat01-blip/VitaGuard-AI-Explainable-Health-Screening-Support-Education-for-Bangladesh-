"""Render aggregate development and local load figures."""
from pathlib import Path
import argparse,json,sys

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--plot-libs",type=Path)
    args=parser.parse_args()
    if args.plot_libs:sys.path.append(str(args.plot_libs))
    import matplotlib.pyplot as plt
    here=Path(__file__).resolve().parent
    age=json.loads((here/"age_results.json").read_text())["original"]
    fig,axes=plt.subplots(1,2,figsize=(10,4),layout="constrained")
    for group in ["younger","older"]:
        axes[0].plot(range(1,6),[f[group]["validation"]["recall"] for f in age["folds"]],".-",label=group)
    axes[0].set(xlabel="Validation fold",ylabel="Sensitivity",ylim=(0,1),xticks=range(1,6))
    axes[0].legend()
    for k in ["fn","fp"]:
        axes[1].plot([t["cutoff"] for t in age["thresholds"]],[t[k] for t in age["thresholds"]],".-",label=k.upper())
    axes[1].set(xlabel="Exploratory cutoff",ylabel="Records");axes[1].legend()
    fig.suptitle("DiaBD development records • age ≤40 vs >40 • n = 4,094")
    fig.savefig(here/"age_thresholds.png",dpi=150);plt.close(fig)
    loads=json.loads((here/"load_results.json").read_text())["runs"]
    fig,ax=plt.subplots(figsize=(7,4),layout="constrained")
    for target in dict.fromkeys(s["target"] for s in loads):
        points=[s for s in loads if s["target"]==target][:4]
        ax.plot([s["clients"] for s in points],[s["p95_ms"] for s in points],".-",label=target)
    ax.set(xlabel="Local concurrent clients",ylabel="p95 latency (ms)",xticks=[1,5,10,20],ylim=(0,None))
    ax.legend();fig.savefig(here/"local_load.png",dpi=150);plt.close(fig)
if __name__=="__main__":main()
