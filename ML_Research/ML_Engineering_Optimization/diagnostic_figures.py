"""Additional fold diagnostics and exact additive explanations on the raw log-odds scale."""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from cohorts import HERE, FILES, cohort
from experiment import folds, candidate


def render(name):
    import matplotlib.pyplot as plt

    data = json.loads((HERE / "results" / (name + ".json")).read_text())
    spline = data["families"]["spline"]
    importance = json.loads((HERE / "explanations.json").read_text())[name]["permutation_ap_drop_by_fold"]
    x, y, groups, _ = cohort(name)
    contributions = []
    # Each transformed feature depends on one input column. Sum its linear
    # contributions by source column, centering on that fold's training data.
    for record, (train, valid) in zip(spline["folds"], folds(y, groups, 5)):
        params = record["selected"]
        model = candidate(name, x.columns, "spline", params["C"], params["weight"]).fit(x.iloc[train], y[train])
        preprocess = model[:-1]
        estimator = model[-1]
        background = preprocess.transform(x.iloc[train]).mean(axis=0)
        terms = (preprocess.transform(x.iloc[valid]) - background) * estimator.coef_[0]
        transformed_names = preprocess[-1].get_feature_names_out()
        assigned = []
        for column in x.columns:
            indices = [i for i, label in enumerate(transformed_names)
                       if label.split("__", 1)[1] == column or label.split("__", 1)[1].startswith(column + "_")]
            assert indices, column
            assigned.append(terms[:, indices].sum(axis=1))
        summed = np.array(assigned).T
        np.testing.assert_allclose(summed.sum(axis=1) + estimator.intercept_[0] + background @ estimator.coef_[0],
                                   model.decision_function(x.iloc[valid]), atol=1e-9)
        contributions.append(summed)
    fig, axes = plt.subplots(2, 2, figsize=(13, 9), layout="constrained")
    ax = axes[0, 0]
    for fold in spline["folds"]:
        trials = fold["trials"]
        ax.plot(range(len(trials)), [t["ap"] for t in trials], ".-", label=f"Fold {fold['fold'] + 1}")
    ax.set(xticks=range(4), xticklabels=["0.1 / uniform", "0.1 / balanced", "1 / uniform", "1 / balanced"],
           xlabel="Regularization C / class weight", ylabel="Inner average precision")
    ax.legend(fontsize=8)
    axes[0, 1].barh(list(importance), [np.mean(v) for v in importance.values()])
    axes[0, 1].set_xlabel("Mean outer-fold AP drop under permutation")
    ax = axes[1, 0]
    for i, (key, group) in enumerate(spline["subgroups"].items()):
        if group.get("metrics"):
            ax.barh(key, group["metrics"]["recall"])
    ax.set(xlim=(0, 1), xlabel="Subgroup recall (eligible groups only)")
    axes[1, 1].barh(list(x.columns), np.abs(np.vstack(contributions)).mean(axis=0))
    axes[1, 1].set_xlabel("Mean |interventional SHAP|, raw log odds")
    fig.suptitle(f"{name} • spline development diagnostics (n={len(y)})")
    fig.savefig(HERE / "figures" / (name + "_diagnostics.png"), dpi=130)
    plt.close(fig)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--plot-libs", type=Path)
    args = parser.parse_args()
    if args.plot_libs:
        sys.path.append(str(args.plot_libs))
    for pathway in FILES:
        render(pathway)
