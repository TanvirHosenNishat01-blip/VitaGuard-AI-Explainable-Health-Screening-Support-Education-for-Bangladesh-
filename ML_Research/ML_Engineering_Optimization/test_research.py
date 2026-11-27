"""Research regression checks; no application database is used."""
import json
import unittest
from unittest.mock import patch
import joblib
import numpy as np
import pandas as pd
from cohorts import cohort, clean_measurements, HERE
from experiment import candidate, folds, as_logits
from app.services.bd_cvd_chart import CELLS, lookup_chart
from app.services import lineage
from app.security_config import cors_origins


class ResearchTests(unittest.TestCase):
    def test_partitions_and_artifacts(self):
        for name,n,k in [("diabd",5119,324),("pima",768,268),("cleveland",297,137)]:
            x,y,g,meta=cohort(name)
            self.assertEqual((meta["clean_rows"],meta["positive"]),(n,k))
            self.assertEqual(len(y)+meta["historical_rows_excluded"]+meta["train_feature_matches_excluded"],n)
            splits=folds(y,g,5)
            self.assertEqual(sorted(np.concatenate([va for _,va in splits])),list(range(len(y))))
            bundle=joblib.load(HERE/"results"/(name+"_offline.joblib"))
            self.assertEqual(bundle["features"],list(x))
            raw=bundle["estimator"].predict_proba(x.iloc[:7])[:,1]
            p=bundle["calibrator"].predict_proba(as_logits(raw))[:,1]
            self.assertTrue(np.all((p>=0)&(p<=1)))
            self.assertGreaterEqual(bundle["threshold"],0)
            self.assertLessEqual(bundle["threshold"],1)

    def test_pima_medians_are_training_only(self):
        x,y,g,_=cohort("pima")
        tr,va=folds(y,g,5)[0]
        model=candidate("pima",x.columns,"spline",1,None).fit(x.iloc[tr],y[tr])
        transform=model.steps[1][1]
        columns=transform.transformers_[0][2]
        imputer=transform.named_transformers_["numeric"].steps[0][1]
        expected=clean_measurements(x.iloc[tr])[columns].median()
        np.testing.assert_allclose(expected,imputer.statistics_)
        changed=x.iloc[va].copy()
        changed["Insulin"]=0
        model.predict_proba(changed)
        np.testing.assert_allclose(expected,imputer.statistics_)

    def test_chart_cells_and_boundaries(self):
        for (low,high,group,pressure,bmi),expected in CELLS.items():
            sex,smoker=group.split("_")
            s={"lt120":119,"ge180":180}.get(pressure,pressure)
            b={"lt20":19,"ge35":35}.get(bmi,bmi)
            for age in (low,high):
                got=lookup_chart(age,int(sex=="male"),smoker=="yes",int(s),float(b))
                self.assertEqual(got["chart_percent"],expected)
        self.assertEqual(len(CELLS),700)
        for age in (39,75):
            self.assertIsNone(lookup_chart(age,0,False,125,22))

    def test_manifest_read_once(self):
        with patch.object(lineage,"artifact_baseline",wraps=lineage.artifact_baseline) as read:
            self.assertEqual(len(lineage.pathway_lineage()["pathways"]),4)
            self.assertEqual(read.call_count,1)
            lineage.pathway_lineage("who_chart")
            self.assertEqual(read.call_count,1)

    def test_production_origin_configuration(self):
        with patch("app.security_config.load_local_env"), patch.dict("os.environ",{"VITAGUARD_ENV":"production","CORS_ORIGINS":" , "}):
            with self.assertRaises(RuntimeError):
                cors_origins()
        with patch("app.security_config.load_local_env"), patch.dict("os.environ",{"VITAGUARD_ENV":"production","CORS_ORIGINS":"https://example.invalid"}):
            self.assertEqual(cors_origins(),["https://example.invalid"])


if __name__=="__main__":
    unittest.main()
