"""Check protected inputs, model equivalence, subgroup and referral arithmetic."""
import hashlib,json,sys,warnings
from pathlib import Path
import numpy as np
import pandas as pd
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sys.path.insert(0,str(ROOT/"backend"))
from app.services.model_service import cardio_scaler,predict_cardio,CARDIO_FEATURES

def main():
    hashes=json.loads((HERE/"protected.json").read_text())
    for name,expected in hashes.items():
        assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected,name
    assert tuple(cardio_scaler.feature_names_in_)==CARDIO_FEATURES
    for row in json.loads((HERE/"cleveland_fixture.json").read_text()):
        raw=np.asarray([row["input"]])
        with warnings.catch_warnings(record=True) as old:
            warnings.simplefilter("always")
            reference=cardio_scaler.transform(raw)
        assert any("feature names" in str(w.message) for w in old)
        with warnings.catch_warnings():
            warnings.simplefilter("error",UserWarning)
            np.testing.assert_array_equal(reference,cardio_scaler.transform(pd.DataFrame(raw,columns=CARDIO_FEATURES)))
            assert predict_cardio(row["input"])==row["expected"]
    data=json.loads((HERE/"age_results.json").read_text())
    for variant in data.values():
        for label,group in variant["groups"].items():
            m=group["summary"]
            assert m["tp"]==sum(f[label]["validation"]["tp"] for f in variant["folds"])
            assert m["recall"]==m["tp"]/m["positive"]
            bins=group["calibration"]["bins"]
            np.testing.assert_allclose(sum(b["n"]*b["observed"] for b in bins),m["positive"])
            np.testing.assert_allclose(sum(b["n"]*abs(b["observed"]-b["mean_score"]) for b in bins)/m["n"],group["calibration"]["ece"])
        for row in variant["thresholds"]:
            for i,q in enumerate([.03,.06,.10]):
                np.testing.assert_allclose(row["referrals_per_1000_at_3_6_10_percent"][i],
                    1000*(q*row["tp"]/row["positive"]+(1-q)*row["fp"]/(row["n"]-row["positive"])))
    print(f"PASS {len(hashes)} protected hashes, Cleveland fixtures and subgroup arithmetic")
if __name__=="__main__":main()
