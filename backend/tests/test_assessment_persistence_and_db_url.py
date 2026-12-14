import os
import sys
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import patch

os.environ["JWT_SECRET"] = "unit-test-signing-secret-value-32chars-min"
os.environ["VITAGUARD_ENV"] = "development"
os.environ["VITAGUARD_APPLY_PHASE2_SCHEMA"] = "1"
os.environ["CORS_ORIGINS"] = "http://127.0.0.1:5173,http://localhost:5173"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth import create_access_token, get_password_hash
from app.database.database import Base, _resolve_database_url, get_db
from app.main import app
from app.models.models import Appointment, AuditLog, BangladeshScreeningRecord, User
from app.models.phase2 import Phase2Base

DIABD_PAYLOAD = {
    "age": 54,
    "sex": "male",
    "bmi": 28.4,
    "systolic_bp": 148,
    "diastolic_bp": 94,
    "family_diabetes": 1,
    "screening_consent": True,
    "consent_language": "en",
}

WHO_PAYLOAD = {
    "age": 56,
    "sex": "male",
    "smoker": 1,
    "systolic_bp": 152,
    "bmi": 27.5,
    "prior_cvd": 0,
    "screening_consent": True,
    "consent_language": "bn",
}


class AssessmentPersistenceAndDatabaseUrlTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        Phase2Base.metadata.create_all(self.engine)
        self.Session = sessionmaker(bind=self.engine)

        def override_db():
            db = self.Session()
            try:
                yield db
            finally:
                db.close()

        self._prev_override = app.dependency_overrides.get(get_db)
        app.dependency_overrides[get_db] = override_db
        self.client = TestClient(app)

    def tearDown(self):
        if self._prev_override is None:
            app.dependency_overrides.pop(get_db, None)
        else:
            app.dependency_overrides[get_db] = self._prev_override

    def _add_user(self, role, username, status="approved"):
        db = self.Session()
        user = User(
            username=username,
            email=f"{username}@example.com",
            full_name=username,
            name=username,
            password_hash=get_password_hash("StrongPass#2026!"),
            role=role,
            verification_status=status if role == "doctor" else "not_required",
            is_active=1,
            bmdc_number="A-9901" if role == "doctor" else None,
            specialty="Internal Medicine" if role == "doctor" else None,
            workplace="Dhaka Clinic" if role == "doctor" else None,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        uid = user.id
        db.close()
        token = create_access_token({"sub": str(uid), "username": username, "role": role})
        return uid, {"Authorization": f"Bearer {token}"}

    def test_screening_dates_display_in_bangladesh_time_without_changing_storage(self):
        patient_id, headers = self._add_user("patient", "timezone_patient")
        utc_created = datetime(2026, 12, 14, 20, 30)
        with self.Session() as db:
            for pathway in ("diabd", "who_chart"):
                db.add(BangladeshScreeningRecord(
                    user_id=patient_id, pathway=pathway, age=54, sex="male",
                    risk_label="Low", created_at=utc_created,
                ))
            db.commit()

        response = self.client.get("/api/patient/dashboard", headers=headers)
        self.assertEqual(response.status_code, 200, response.text)
        records = response.json()["measurements"]
        self.assertEqual(len(records), 2)
        for record in records:
            self.assertEqual(record["date"], "Dec 15, 2026, 02:30 AM BST")
            self.assertEqual(record["created_at"], "Dec 15, 2026")
        with self.Session() as db:
            for row in db.query(BangladeshScreeningRecord).all():
                self.assertEqual(row.created_at, utc_created)

    def test_database_url_resolution_for_live_deployments(self):
        with patch.dict(os.environ, {"DATABASE_URL": "postgres://user:pw@host:5432/vitaguard"}, clear=True):
            url, _ = _resolve_database_url()
            self.assertEqual(url, "postgresql://user:pw@host:5432/vitaguard")

        with patch.dict(
            os.environ,
            {
                "DATABASE_URL": "postgresql://user:pw@host:5432/vitaguard",
                "VITAGUARD_DB_PATH": "backend/presentation/vitaguard_presentation.db",
            },
            clear=True,
        ):
            url, _ = _resolve_database_url()
            self.assertTrue(url.startswith("sqlite:///"))
            self.assertTrue(url.endswith("vitaguard_presentation.db"))

    def test_guest_assessments_stay_unsaved_while_signed_in_assessments_persist(self):
        # 1. Guest runs are NOT saved
        g_diabd = self.client.post("/api/bangladesh/diabetes", json=DIABD_PAYLOAD)
        self.assertEqual(g_diabd.status_code, 200, g_diabd.text)
        self.assertFalse(g_diabd.json()["saved"])
        self.assertIsNone(g_diabd.json()["record_id"])

        g_who = self.client.post("/api/bangladesh/cvd", json=WHO_PAYLOAD)
        self.assertEqual(g_who.status_code, 200, g_who.text)
        self.assertFalse(g_who.json()["saved"])
        self.assertIsNone(g_who.json()["record_id"])

        db = self.Session()
        self.assertEqual(db.query(BangladeshScreeningRecord).count(), 0)
        db.close()

        # 2. Signed-in patient runs ARE saved and visible on Patient Dashboard & Journey
        pat_id, pat_h = self._add_user("patient", "saved_pat1")
        other_id, other_h = self._add_user("patient", "other_pat2")
        doc_id, doc_h = self._add_user("doctor", "care_doc1")
        admin_id, admin_h = self._add_user("admin", "gov_admin1")

        p_diabd = self.client.post("/api/bangladesh/diabetes", json=DIABD_PAYLOAD, headers=pat_h)
        self.assertEqual(p_diabd.status_code, 200, p_diabd.text)
        self.assertTrue(p_diabd.json()["saved"])
        diabd_rec_id = p_diabd.json()["record_id"]
        self.assertIsNotNone(diabd_rec_id)

        p_who = self.client.post("/api/bangladesh/cvd", json=WHO_PAYLOAD, headers=pat_h)
        self.assertEqual(p_who.status_code, 200, p_who.text)
        self.assertTrue(p_who.json()["saved"])
        who_rec_id = p_who.json()["record_id"]
        self.assertIsNotNone(who_rec_id)

        # Patient dashboard includes both saved screenings; other patient sees none
        pat_dash = self.client.get("/api/patient/dashboard", headers=pat_h).json()
        pathways = [m["pathway"] for m in pat_dash["measurements"]]
        self.assertIn("diabd", pathways)
        self.assertIn("who_chart", pathways)
        self.assertTrue(all(m["historical_only"] is False for m in pat_dash["measurements"]))

        other_dash = self.client.get("/api/patient/dashboard", headers=other_h).json()
        self.assertEqual(other_dash["measurements"], [])

        # Patient journey includes both saved screenings
        journey = self.client.get("/api/patient/journey", headers=pat_h).json()["events"]
        self.assertEqual(len([e for e in journey if e.get("pathway") in {"diabd", "who_chart"}]), 2)

        # Admin dashboard counts Bangladesh screenings accurately
        admin_dash = self.client.get("/api/admin/dashboard", headers=admin_h).json()
        self.assertEqual(admin_dash["bangladesh_screenings_count"], 2)
        self.assertEqual(admin_dash["current_health_records"], 2)

        # 3. Unrelated doctor CANNOT see patient screenings; confirmed appointment unlocks them
        self.assertEqual(self.client.get("/api/doctor/records", headers=doc_h).json()["patients"], [])

        db = self.Session()
        db.add(
            Appointment(
                patient_id=pat_id,
                doctor_id=doc_id,
                kind="general",
                record_id=0,
                starts_at=datetime.utcnow() + timedelta(days=1),
                ends_at=datetime.utcnow() + timedelta(days=1, minutes=30),
                status="confirmed",
                doctor_slot=f"{doc_id}|slot1",
                patient_slot=f"{pat_id}|slot1",
            )
        )
        db.commit()
        db.close()

        doc_records = self.client.get("/api/doctor/records", headers=doc_h).json()["patients"]
        self.assertEqual(len(doc_records), 1)
        self.assertEqual(doc_records[0]["id"], pat_id)
        self.assertEqual(doc_records[0]["totalRecords"], 2)
        self.assertNotEqual(doc_records[0]["riskLevel"], "Unassessed")

        # Doctor CAN attach a clinical guideline to saved Bangladesh DiaBD screening
        guide = self.client.post(
            "/api/doctor/assign-guideline",
            headers=doc_h,
            json={
                "patient_id": pat_id,
                "assessment_type": "Bangladesh DiaBD Screening",
                "assessment_id": f"bd_{diabd_rec_id}",
                "guideline": "Recommend confirmatory fasting glucose and HbA1c test at clinic.",
            },
        )
        self.assertEqual(guide.status_code, 200, guide.text)

        # 4. Audit logs recorded SCREENING_SAVED events
        db = self.Session()
        saved_audits = db.query(AuditLog).filter(AuditLog.user_id == pat_id, AuditLog.action == "SCREENING_SAVED").count()
        db.close()
        self.assertEqual(saved_audits, 2)

        # 5. Deletion request removes Bangladesh screenings cleanly
        del_res = self.client.post(
            "/api/patient/deletion-request",
            headers=pat_h,
            json={"confirm_username": "saved_pat1", "password": "StrongPass#2026!", "scope": "screening"},
        )
        self.assertEqual(del_res.status_code, 200, del_res.text)
        self.assertEqual(del_res.json()["deleted"]["bangladesh_screenings"], 2)

        after_dash = self.client.get("/api/patient/dashboard", headers=pat_h).json()
        self.assertEqual(after_dash["measurements"], [])


if __name__ == "__main__":
    unittest.main()
