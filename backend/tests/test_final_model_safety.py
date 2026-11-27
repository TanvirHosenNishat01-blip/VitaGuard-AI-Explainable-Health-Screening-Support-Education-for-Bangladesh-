"""File-backed synthetic integration tests for the synthetic-only research models."""
import os
import secrets
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from pathlib import Path
from threading import Barrier
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import func, select

fixture_dir = tempfile.TemporaryDirectory()
os.environ.update(
    JWT_SECRET=secrets.token_urlsafe(48), VITAGUARD_ENV="development",
    CORS_ORIGINS="http://localhost:5173", VITAGUARD_APPLY_PHASE2_SCHEMA="1",
    VITAGUARD_DB_PATH=str(Path(fixture_dir.name) / "safety.db"),
)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.auth import create_access_token
from app.database.database import Base, SessionLocal, engine
from app.main import app
from app.models.models import Appointment, CardioPredictionRecord, ClinicalGuideline, PredictionRecord, ScreeningReview, User
from app.models.phase2 import DoctorTimeBlock, Phase2Base


def tearDownModule():
    engine.dispose()
    fixture_dir.cleanup()


class FinalSafetyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app).__enter__()
        cls.headers = {"guest": {}}
        cls.person = {}
        with SessionLocal() as db:
            for label, role in [
                ("patient", "patient"), ("other", "patient"), ("new_patient", "patient"), ("doctor", "doctor"),
                ("second_doctor", "doctor"), ("admin", "admin"),
            ]:
                user = User(username=label, email=f"{label}@example.invalid", name=label,
                            role=role, password_hash="unused", is_active=1, verification_status="approved")
                db.add(user)
                db.flush()
                cls.person[label] = user.id
                token = create_access_token({"sub": str(user.id), "username": label, "role": role})
                cls.headers[label] = {"Authorization": f"Bearer {token}"}
            legacy = PredictionRecord(user_id=cls.person["patient"], prediction=1, risk_level="High Risk",
                                      risk_probability_percentage=78)
            db.add(legacy)
            db.flush()
            cls.legacy_id = legacy.id
            db.add(ClinicalGuideline(patient_id=cls.person["patient"], doctor_id=cls.person["doctor"],
                                     doctor_name="Synthetic doctor", assessment_type="Diabetes Assessment",
                                     assessment_id=f"d_{legacy.id}", guideline_text="Historical fixture"))
            review = ScreeningReview(patient_id=cls.person["patient"], record_kind="diabetes",
                                     record_id=legacy.id, status="open")
            db.add(review)
            db.flush()
            cls.review_id = review.id
            for patient in ["patient", "other"]:
                db.add(CardioPredictionRecord(
                    user_id=cls.person[patient], age=45, sex=1, cp=3, trestbps=120, chol=230,
                    fbs=0, restecg=1, thalach=150, exang=0, oldpeak=1.5, slope=2, ca=0, thal=2,
                    prediction=0, risk_level="Low Risk", risk_probability_percentage=10,
                ))
            db.commit()

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)

    def table_counts(self):
        with SessionLocal() as db:
            return {t.name: db.scalar(select(func.count()).select_from(t))
                    for metadata in (Base.metadata, Phase2Base.metadata) for t in metadata.tables.values()}

    def test_retired_routes_reject_all_role_sessions(self):
        before = self.table_counts()
        values = {"age": 35, "bmi": 25.5, "glucose": 120, "blood_pressure": 80, "insulin": 85,
                  "skin_thickness": 20, "pregnancies": 2, "diabetes_pedigree": 0.5, "screening_consent": True}
        for role in ["guest", "patient", "doctor", "admin"]:
            for url in ["/api/predict", "/api/predict/diabetes"]:
                with self.subTest(role=role, url=url):
                    with patch("app.services.diabetes_service._artifacts") as artifacts:
                        res = self.client.post(url, json=values, headers=self.headers[role])
                        artifacts.assert_not_called()
                    self.assertEqual(res.status_code, 410)
                    self.assertEqual(res.json()["detail"]["code"], "PIMA_SYNTHETIC_ONLY")
        self.assertEqual(before, self.table_counts())

    def test_demo_rejects_invalid_fixture_requests_without_saving(self):
        before = self.table_counts()
        for body in [{}, {"profile_id": "unregistered"}, {"profile_id": 1},
                     {"profile_id": "example_a", "glucose": 120}, {"profile_id": "example_b", "save": True},
                     {"profile_id": "example_a", "demo": True, "measurements": {"Age": 35}}]:
            with self.subTest(body=body):
                with patch("app.routes.prediction.run_synthetic_profile") as run_demo:
                    res = self.client.post("/api/research/pima/demo", json=body, headers=self.headers["patient"])
                    run_demo.assert_not_called()
                self.assertEqual(res.status_code, 422)
                self.assertEqual(res.json()["detail"]["code"], "PIMA_INVALID_PROFILE")
        res = self.client.post("/api/research/pima/demo?age=35", json={"profile_id": "example_a"})
        self.assertEqual(res.status_code, 422)
        self.assertEqual(before, self.table_counts())

    def test_registered_fixtures_are_reproducible_nonclinical_and_nonpersistent(self):
        before = self.table_counts()
        for profile_id in ["example_a", "example_b"]:
            reference = None
            for role in ["guest", "patient", "doctor", "admin"]:
                response = self.client.post("/api/research/pima/demo", json={"profile_id": profile_id},
                                            headers=self.headers[role])
                self.assertEqual(response.status_code, 200, response.text)
                data = response.json()
                self.assertEqual(data["profile_id"], profile_id)
                self.assertIs(data["research_only"], True)
                self.assertIs(data["saved"], False)
                self.assertTrue(0 <= data["demo_score"] <= 100)
                self.assertTrue({"risk_probability_percentage", "record_id", "user_id", "prediction",
                                 "risk_level", "personalized_recommendations"}.isdisjoint(data))
                if reference is None:
                    reference = data["demo_score"]
                self.assertEqual(data["demo_score"], reference)
        self.assertEqual(before, self.table_counts())

    def test_archived_pima_cannot_initiate_clinical_work(self):
        before = self.table_counts()
        review = self.client.post("/api/reviews", headers=self.headers["patient"],
                                  json={"kind": "diabetes", "record_id": self.legacy_id})
        self.assertEqual(review.status_code, 409, review.text)
        day = (date.today() + timedelta(days=4)).isoformat()
        appointment = self.client.post("/api/appointments", headers=self.headers["patient"],
                                       json={"kind": "diabetes", "doctor_id": self.person["doctor"],
                                             "date": day, "time": "10:00"})
        self.assertEqual(appointment.status_code, 409, appointment.text)
        payload = {"patient_id": self.person["patient"], "assessment_type": "Diabetes Assessment",
                   "assessment_id": f"d_{self.legacy_id}", "guideline": "Synthetic record"}
        forbidden = self.client.post("/api/doctor/assign-guideline", headers=self.headers["admin"], json=payload)
        self.assertEqual(forbidden.status_code, 409, forbidden.text)
        self.assertEqual(before, self.table_counts())
        with SessionLocal() as db:
            self.assertEqual(db.get(PredictionRecord, self.legacy_id).risk_probability_percentage, 78)

    def test_archived_score_has_bilingual_warning_and_stays_private(self):
        def measurements(role):
            res = self.client.get("/api/patient/dashboard", headers=self.headers[role])
            self.assertEqual(res.status_code, 200)
            return res.json()["measurements"]
        archived = [m for m in measurements("patient") if m.get("pathway") == "pima"]
        self.assertEqual(len(archived), 1)
        row = archived[0]
        self.assertIs(row["historical_only"], True)
        self.assertEqual(row["model_status"], "HISTORICAL_COMPROMISED")
        self.assertEqual(row["archived_result"]["score"], 78)
        self.assertIn("insulin", row["warning_en"].lower())
        self.assertIn("ইনসুলিন", row["warning_bn"])
        self.assertFalse(any(m.get("pathway") == "pima" for m in measurements("other")))
        reviews = self.client.get("/api/doctor/reviews", headers=self.headers["doctor"])
        self.assertEqual(reviews.status_code, 200)
        archived_review = next(r for r in reviews.json()["reviews"] if r["id"] == self.review_id)
        self.assertTrue(archived_review["historical_only"])
        self.assertNotIn("probability", archived_review)
        unrelated = self.client.get("/api/doctor/reviews", headers=self.headers["second_doctor"])
        self.assertEqual(unrelated.json()["reviews"], [])
        for role, expected in [("doctor", 409), ("second_doctor", 404)]:
            marked = self.client.post(f"/api/doctor/reviews/{self.review_id}/seen", headers=self.headers[role])
            self.assertEqual(marked.status_code, expected)
        panel = self.client.get("/api/doctor/records", headers=self.headers["doctor"])
        patient = next(p for p in panel.json()["patients"] if p["id"] == self.person["patient"])
        self.assertEqual(patient["riskLevel"], "Unassessed")
        assessment = next(a for a in patient["assessments"] if a["id"] == f"d_{self.legacy_id}")
        self.assertTrue(assessment["historical_only"])
        self.assertNotIn("probability", assessment)

    def test_other_pathway_api_contracts(self):
        diabetes = self.client.post("/api/bangladesh/diabetes", json={
            "age": 40, "sex": "female", "bmi": 24, "systolic_bp": 120, "diastolic_bp": 80,
            "family_diabetes": 0, "screening_consent": True,
        })
        self.assertEqual(diabetes.status_code, 200, diabetes.text)
        self.assertEqual(diabetes.json()["threshold_percent"], 51)
        self.assertIn("screening_score_index", diabetes.json())
        chart = {"age": 40, "sex": "male", "bmi": 24, "systolic_bp": 125,
                 "smoker": 0, "prior_cvd": 0, "screening_consent": True}
        for age, expected in [(39, 422), (40, 200), (74, 200), (75, 422)]:
            response = self.client.post("/api/bangladesh/cvd", json={**chart, "age": age})
            self.assertEqual(response.status_code, expected)
            if expected == 200:
                self.assertEqual(response.json()["disclaimer_code"], "bd_cvd_chart")
        excluded = self.client.post("/api/bangladesh/cvd", json={**chart, "prior_cvd": 1})
        self.assertEqual(excluded.status_code, 400)
        self.assertIn("heart attack or stroke", excluded.json()["detail"])

    def test_cleveland_only_scores_fixed_profiles(self):
        before = self.table_counts()
        for role in ["guest","patient","doctor","admin"]:
            headers = self.headers[role]
            for body in [{"age": 45,"screening_consent": True}, {"profile_id": "example_a"}]:
                response = self.client.post("/api/predict/cardio", headers=headers, json=body)
                self.assertEqual(response.status_code, 410)
                self.assertEqual(response.json()["detail"]["code"], "CLEVELAND_SYNTHETIC_ONLY")
            for body in [{}, {"profile_id": "unknown"}, {"profile_id":"example_a","age":60},
                         {"profile_id":"example_b","save":True}]:
                response = self.client.post("/api/research/cleveland/demo", headers=headers, json=body)
                self.assertEqual(response.status_code,422)
            for profile in ["example_a","example_b"]:
                response = self.client.post("/api/research/cleveland/demo", headers=headers,json={"profile_id":profile})
                self.assertEqual(response.status_code,200)
                result=response.json()
                self.assertEqual(result["profile_id"],profile)
                self.assertTrue(result["research_only"])
                self.assertFalse(result["saved"])
                self.assertEqual(len(result["feature_importance"]),13)
                self.assertEqual(result["explanation_type"],"global_coefficients")
        self.assertEqual(before,self.table_counts())
        history=self.client.get("/api/patient/dashboard",headers=self.headers["patient"]).json()["measurements"]
        archive=next(row for row in history if row["pathway"]=="cleveland")
        self.assertTrue(archive["historical_only"])
        self.assertNotIn("probability",archive)
        refusal=self.client.post("/api/reviews",headers=self.headers["patient"],json={"kind":"heart","record_id":archive["id"]})
        self.assertEqual(refusal.status_code,409)
        self.assertEqual(refusal.json()["detail"]["code"],"CLEVELAND_HISTORICAL_RECORD_ONLY")

    def test_general_appointment_needs_no_research_score(self):
        request = {"kind":"general", "date":(date.today()+timedelta(days=6)).isoformat(),
                   "time":"10:00", "doctor_id":self.person["doctor"]}
        response=self.client.post("/api/appointments",headers=self.headers["new_patient"],json=request)
        self.assertEqual(response.status_code,200,response.text)
        with SessionLocal() as db:
            booking=db.get(Appointment,response.json()["id"])
            self.assertEqual(booking.record_id,0)
            self.assertIsNone(booking.screening_probability)
        for kind in ["heart","diabetes"]:
            rejected=self.client.post("/api/appointments",headers=self.headers["patient"],json={**request,"kind":kind})
            self.assertEqual(rejected.status_code,409)
        guideline=self.client.post("/api/doctor/assign-guideline",headers=self.headers["admin"],
            json={"patient_id":self.person["patient"],"assessment_type":"Cardiovascular Assessment",
                  "assessment_id":"c_1","guideline":"Synthetic test only"})
        self.assertEqual(guideline.status_code,409)

    def test_booking_collisions_and_blocked_rescheduling(self):
        day = (date.today() + timedelta(days=4)).isoformat()
        physician = self.person["doctor"]
        with SessionLocal() as db:
            db.add(DoctorTimeBlock(doctor_id=physician, block_date=day, block_time="14:00"))
            db.commit()

        def book(pair, slot):
            patient, doctor = pair
            return self.client.post("/api/appointments", headers=self.headers[patient],
                                    json={"doctor_id": self.person[doctor], "kind": "general",
                                          "date": day, "time": slot})

        def available(slot):
            res = self.client.get("/api/appointments/slots", headers=self.headers["patient"],
                                  params={"doctor_id": physician, "date": day})
            res.raise_for_status()
            return next(v["available"] for v in res.json()["slots"] if v["time"] == slot)

        for slot, pairs in [
            ("10:00", [("patient", "doctor"), ("other", "doctor")]),
            ("11:00", [("patient", "doctor"), ("patient", "second_doctor")]),
            ("12:00", [("patient", "doctor"), ("patient", "doctor")]),
        ]:
            gate = Barrier(4)
            def compete(index):
                gate.wait(timeout=10)
                return book(pairs[index % 2], slot)
            with ThreadPoolExecutor(4) as pool:
                responses = list(pool.map(compete, range(4)))
            self.assertEqual(sorted(v.status_code for v in responses), [200, 409, 409, 409])
        original_id = next(v.json()["id"] for v in responses if v.status_code == 200)
        self.assertFalse(available("12:00"))
        self.assertFalse(available("14:00"))
        self.assertEqual(book(("patient", "doctor"), "14:00").status_code, 409)
        with SessionLocal() as db:
            self.assertEqual(db.query(Appointment).count(), 3)
            start = datetime.fromisoformat(day + "T15:15")
            record = db.query(CardioPredictionRecord).filter_by(user_id=self.person["other"]).one()
            db.add(Appointment(patient_id=self.person["other"], doctor_id=self.person["second_doctor"],
                               kind="heart", record_id=record.id, status="confirmed",
                               starts_at=start, ends_at=start + timedelta(minutes=30)))
            db.commit()
        self.assertEqual(book(("patient", "second_doctor"), "15:00").status_code, 409)
        self.assertEqual(book(("other", "doctor"), "15:30").status_code, 409)
        suggested = self.client.post(f"/api/doctor/appointments/{original_id}/suggest",
                                     headers=self.headers["doctor"], json={"date": day, "time": "14:00"})
        self.assertEqual(suggested.status_code, 200)
        refused = self.client.post(f"/api/appointments/{original_id}/accept-suggestion",
                                   headers=self.headers["patient"])
        self.assertEqual(refused.status_code, 409)
        self.assertFalse(available("12:00"))


if __name__ == "__main__":
    unittest.main()
