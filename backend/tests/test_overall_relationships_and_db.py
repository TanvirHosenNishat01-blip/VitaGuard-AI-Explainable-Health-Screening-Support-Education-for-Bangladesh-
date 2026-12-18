import base64
import os
import sys
import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path

os.environ["JWT_SECRET"] = "unit-test-signing-secret-value-32chars-min"
os.environ["VITAGUARD_ENV"] = "development"
os.environ["VITAGUARD_APPLY_PHASE2_SCHEMA"] = "1"
os.environ["CORS_ORIGINS"] = "http://127.0.0.1:5173,http://localhost:5173"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pyotp
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth import create_access_token, get_password_hash
from app.database.database import Base, get_db
from app.main import app
from app.models.models import AuditLog, HealthNotice, User
from app.models.phase2 import Phase2Base

PNG_BYTES = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
    b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01"
    b"\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
)
PDF_BYTES = b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"


def _b64(raw: bytes, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}"


class OverallFourRoleRelationshipsAndDatabaseTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self._prev_upload_dir = os.environ.get("VITAGUARD_UPLOAD_DIR")
        os.environ["VITAGUARD_UPLOAD_DIR"] = self._tmp.name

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
        if self._prev_upload_dir is None:
            os.environ.pop("VITAGUARD_UPLOAD_DIR", None)
        else:
            os.environ["VITAGUARD_UPLOAD_DIR"] = self._prev_upload_dir
        self._tmp.cleanup()

    def test_database_health_and_all_four_role_relationships(self):
        # ------------------------------------------------------------------
        # 1. Database connection, schema tables & health endpoint
        # ------------------------------------------------------------------
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200, health.text)
        h_body = health.json()
        self.assertEqual(h_body["status"], "ok")
        self.assertEqual(h_body["database"], "connected")
        self.assertTrue(h_body["core_tables_ready"])
        self.assertTrue(h_body["phase2_ready"])
        self.assertGreaterEqual(h_body["core_table_count"], 16)
        self.assertNotIn("sqlite:///", str(h_body))

        tables = set(inspect(self.engine).get_table_names())
        for required_table in (
            "users",
            "bangladesh_screenings",
            "appointments",
            "clinical_guidelines",
            "health_notices",
            "health_notice_replies",
            "notice_reports",
            "notifications",
            "audit_logs",
            "verification_reviews",
            "coordination_threads",
            "coordination_messages",
            "doctor_time_blocks",
        ):
            self.assertIn(required_table, tables)

        # ------------------------------------------------------------------
        # 2. Admin creation + TOTP 2FA enrollment & login
        # ------------------------------------------------------------------
        with self.Session() as db:
            admin = User(
                username="sysadmin1",
                email="sysadmin1@example.com",
                full_name="System Admin",
                name="System Admin",
                password_hash=get_password_hash("AdminPass#2026!"),
                role="admin",
                verification_status="not_required",
                is_active=1,
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            admin_id = admin.id

        enroll = self.client.post(
            "/api/auth/admin/totp/enroll",
            json={"username": "sysadmin1", "password": "AdminPass#2026!"},
        )
        self.assertEqual(enroll.status_code, 200, enroll.text)
        secret = enroll.json()["secret"]
        confirm = self.client.post(
            "/api/auth/admin/totp/confirm",
            json={"username": "sysadmin1", "password": "AdminPass#2026!", "code": pyotp.TOTP(secret).now()},
        )
        self.assertEqual(confirm.status_code, 200, confirm.text)
        admin_login = self.client.post(
            "/api/auth/login",
            json={
                "username": "sysadmin1",
                "password": "AdminPass#2026!",
                "authenticator_code": pyotp.TOTP(secret).now(),
            },
        )
        self.assertEqual(admin_login.status_code, 200, admin_login.text)
        admin_h = {"Authorization": f"Bearer {admin_login.json()['token']}"}

        # ------------------------------------------------------------------
        # 3. Doctor registration (pending) -> BMDC upload -> Admin review -> Approved
        # ------------------------------------------------------------------
        doc_reg = self.client.post(
            "/api/auth/register",
            json={
                "email": "dr_sultana1@example.com",
                "username": "drsultana1",
                "password": "DoctorPass#2026!",
                "full_name": "Dr. Sultana Akter",
                "role": "doctor",
                "bmdc_number": "A-77120",
                "specialty": "Diabetology & Endocrinology",
                "workplace": "Dhaka Diabetes Center",
                "declaration_accepted": True,
            },
        )
        self.assertEqual(doc_reg.status_code, 200, doc_reg.text)
        doc_id = doc_reg.json()["id"]
        doc_h = {"Authorization": f"Bearer {doc_reg.json()['token']}"}

        # Upload doctor avatar and BMDC certificate
        self.assertEqual(
            self.client.post(
                "/api/media/me/upload",
                headers=doc_h,
                json={"kind": "profile_picture", "filename": "doc.png", "data_base64": _b64(PNG_BYTES, "image/png")},
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.post(
                "/api/media/me/upload",
                headers=doc_h,
                json={"kind": "bmdc_certificate", "filename": "bmdc.pdf", "data_base64": _b64(PDF_BYTES, "application/pdf")},
            ).status_code,
            200,
        )

        # Pending doctor cannot publish notices or access patient dashboard
        notice_body = {
            "title": "Understanding HbA1c and Fasting Blood Glucose Tests",
            "category": "Diabetes Management",
            "content": (
                "Screening estimates are not a medical diagnosis. Confirm elevated readings "
                "with a clinician using fasting plasma glucose or HbA1c laboratory testing."
            ),
        }
        self.assertEqual(self.client.post("/api/notices", headers=doc_h, json=notice_body).status_code, 403)
        self.assertEqual(self.client.get("/api/patient/dashboard", headers=doc_h).status_code, 403)
        self.assertEqual(self.client.get("/api/patient/dashboard", headers=admin_h).status_code, 403)

        # Admin approves doctor
        self.assertEqual(
            self.client.post(
                f"/api/admin/doctors/{doc_id}/review",
                headers=admin_h,
                json={"decision": "approved", "notes": "BMDC document reviewed."},
            ).status_code,
            200,
        )

        # Approved doctor publishes public health notice -> persisted in DB & visible to guest without login
        pub = self.client.post("/api/notices", headers=doc_h, json=notice_body)
        self.assertEqual(pub.status_code, 200, pub.text)
        notice_id = pub.json()["id"]

        with self.Session() as db:
            persisted = db.query(HealthNotice).filter(HealthNotice.id == notice_id).one()
            self.assertEqual(persisted.title, notice_body["title"])

        guest_notices = self.client.get("/api/notices")
        self.assertEqual(guest_notices.status_code, 200)
        self.assertEqual(len(guest_notices.json()["notices"]), 1)
        self.assertFalse(guest_notices.json()["notices"][0]["can_reply"])
        self.assertEqual(guest_notices.json()["notices"][0]["doctor_specialty"], "Diabetology & Endocrinology")
        self.assertEqual(self.client.get(f"/api/media/public/doctors/{doc_id}/avatar").status_code, 200)

        # ------------------------------------------------------------------
        # 4. Patient registration -> Screening -> Appointment -> Care & Messaging
        # ------------------------------------------------------------------
        pat_reg = self.client.post(
            "/api/auth/register",
            json={
                "email": "patient_nabil1@example.com",
                "username": "nabil1",
                "password": "PatientPass#2026!",
                "full_name": "Nabil Hasan",
                "role": "patient",
                "date_of_birth": "1994-03-10",
                "sex": "male",
                "district": "Dhaka",
                "blood_group": "B+",
                "declaration_accepted": True,
            },
        )
        self.assertEqual(pat_reg.status_code, 200, pat_reg.text)
        pat_id = pat_reg.json()["id"]
        pat_h = {"Authorization": f"Bearer {pat_reg.json()['token']}"}

        # Patient saves a DiaBD screening
        screen = self.client.post(
            "/api/bangladesh/diabetes",
            headers=pat_h,
            json={
                "age": 48,
                "sex": "male",
                "bmi": 27.2,
                "systolic_bp": 142,
                "diastolic_bp": 90,
                "family_diabetes": 1,
                "screening_consent": True,
                "consent_language": "en",
            },
        )
        self.assertEqual(screen.status_code, 200, screen.text)
        self.assertTrue(screen.json()["saved"])
        bd_rec_id = screen.json()["record_id"]

        # Patient dashboard shows saved screening, NEVER injects public notices feed
        pat_dash = self.client.get("/api/patient/dashboard", headers=pat_h)
        self.assertEqual(pat_dash.status_code, 200, pat_dash.text)
        self.assertEqual(len(pat_dash.json()["measurements"]), 1)
        self.assertNotIn("notices", pat_dash.json())

        # Patient books general appointment -> pending does NOT unlock records or messaging
        day = (datetime.now() + timedelta(days=3)).strftime("%Y-%m-%d")
        appt = self.client.post(
            "/api/appointments",
            headers=pat_h,
            json={"doctor_id": doc_id, "kind": "general", "date": day, "time": "10:00", "note": "Follow up on diabetes screening"},
        )
        self.assertEqual(appt.status_code, 200, appt.text)
        appt_id = appt.json()["id"]

        self.assertEqual(self.client.get("/api/doctor/records", headers=doc_h).json()["patients"], [])
        self.assertEqual(
            self.client.post("/api/messages/threads", headers=pat_h, json={"doctor_id": doc_id}).status_code,
            404,
        )

        # Doctor confirms -> records, guideline authoring, and messaging all unlock
        self.assertEqual(
            self.client.post(f"/api/doctor/appointments/{appt_id}/confirm", headers=doc_h).status_code,
            200,
        )
        doc_records = self.client.get("/api/doctor/records", headers=doc_h).json()["patients"]
        self.assertEqual(len(doc_records), 1)
        self.assertEqual(doc_records[0]["id"], pat_id)
        self.assertNotIn("email", doc_records[0])

        guide = self.client.post(
            "/api/doctor/assign-guideline",
            headers=doc_h,
            json={
                "patient_id": pat_id,
                "assessment_type": "Bangladesh DiaBD Screening",
                "assessment_id": f"bd_{bd_rec_id}",
                "guideline": "Arrange fasting glucose and HbA1c check at your nearest clinic.",
            },
        )
        self.assertEqual(guide.status_code, 200, guide.text)

        thread = self.client.post("/api/messages/threads", headers=pat_h, json={"doctor_id": doc_id})
        self.assertEqual(thread.status_code, 200, thread.text)
        thread_id = thread.json()["id"]
        msg = self.client.post(
            f"/api/messages/threads/{thread_id}",
            headers=pat_h,
            json={"body": "Should I fast before the lab test?"},
        )
        self.assertEqual(msg.status_code, 200, msg.text)

        # Admin coordination view never leaks private message body
        admin_health = self.client.get("/api/admin/messages/health", headers=admin_h)
        self.assertEqual(admin_health.status_code, 200)
        self.assertFalse(admin_health.json()["bodies_exposed"])
        self.assertNotIn("fast before the lab test", str(admin_health.json()))

        # ------------------------------------------------------------------
        # 5. Admin disable user enforcement (login, dashboard, chart access, messaging)
        # ------------------------------------------------------------------
        # Disable patient -> cannot log in or access patient dashboard or send message
        self.assertEqual(self.client.post(f"/api/admin/users/{pat_id}/toggle-status", headers=admin_h).status_code, 200)
        disabled_pat_login = self.client.post(
            "/api/auth/login",
            json={"username": "nabil1", "password": "PatientPass#2026!"},
        )
        self.assertEqual(disabled_pat_login.status_code, 403)
        self.assertEqual(self.client.get("/api/patient/dashboard", headers=pat_h).status_code, 403)
        self.assertEqual(
            self.client.post(f"/api/messages/threads/{thread_id}", headers=pat_h, json={"body": "Hello"}).status_code,
            401,
        )

        # Re-enable patient -> login & dashboard work again
        self.assertEqual(self.client.post(f"/api/admin/users/{pat_id}/toggle-status", headers=admin_h).status_code, 200)
        reenabled_login = self.client.post(
            "/api/auth/login",
            json={"username": "nabil1", "password": "PatientPass#2026!"},
        )
        self.assertEqual(reenabled_login.status_code, 200)

        # Disable doctor -> cannot log in, cannot publish notices, cannot read records, public avatar hidden
        self.assertEqual(self.client.post(f"/api/admin/users/{doc_id}/toggle-status", headers=admin_h).status_code, 200)
        disabled_doc_login = self.client.post(
            "/api/auth/login",
            json={"username": "drsultana1", "password": "DoctorPass#2026!"},
        )
        self.assertEqual(disabled_doc_login.status_code, 403)
        self.assertEqual(self.client.post("/api/notices", headers=doc_h, json=notice_body).status_code, 403)
        self.assertEqual(self.client.get("/api/doctor/records", headers=doc_h).status_code, 403)
        self.assertEqual(self.client.get(f"/api/media/public/doctors/{doc_id}/avatar").status_code, 404)

        # Verify audit log integrity persisted across operations
        with self.Session() as db:
            actions = {row.action for row in db.query(AuditLog).all()}
            self.assertIn("HEALTH_NOTICE_PUBLISHED", actions)
            self.assertIn("DOCTOR_GUIDELINE_ISSUED", actions)
            self.assertIn("USER_DISABLED", actions)
            self.assertIn("LOGIN_FAILED", actions)


if __name__ == "__main__":
    unittest.main()
