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

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth import create_access_token, get_password_hash
from app.database.database import Base, get_db
from app.main import app
from app.models.models import AuditLog, User
from app.models.phase2 import Phase2Base

# Minimal valid magic-byte payloads (no external binary files needed)
PNG_BYTES = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
    b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01"
    b"\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
)
JPEG_BYTES = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xd9"
PDF_BYTES = b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"


def _b64(raw: bytes, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}"


class UserMediaAndThreeRoleRelationshipTests(unittest.TestCase):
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

    def _create_admin(self):
        db = self.Session()
        admin = User(
            username="admin_test1",
            email="admin_test1@example.com",
            full_name="Test Admin",
            name="Test Admin",
            password_hash=get_password_hash("AdminPass#2026!"),
            role="admin",
            verification_status="not_required",
            is_active=1,
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        admin_id = admin.id
        db.close()
        token = create_access_token({"sub": str(admin_id), "username": "admin_test1", "role": "admin"})
        return admin_id, {"Authorization": f"Bearer {token}"}

    def _register_doctor(self, username, specialty="Cardiology / Cardiovascular"):
        res = self.client.post(
            "/api/auth/register",
            json={
                "email": f"{username}@example.com",
                "username": username,
                "password": "DoctorPass#2026!",
                "full_name": f"Dr. {username}",
                "role": "doctor",
                "bmdc_number": "A-55123",
                "specialty": specialty,
                "workplace": "Dhaka Heart Care",
                "declaration_accepted": True,
            },
        )
        self.assertEqual(res.status_code, 200, res.text)
        data = res.json()
        return data["id"], {"Authorization": f"Bearer {data['token']}"}

    def _register_patient(self, username):
        res = self.client.post(
            "/api/auth/register",
            json={
                "email": f"{username}@example.com",
                "username": username,
                "password": "PatientPass#2026!",
                "full_name": f"Patient {username}",
                "role": "patient",
                "date_of_birth": "1996-05-12",
                "sex": "male",
                "district": "Dhaka",
                "blood_group": "O+",
                "declaration_accepted": True,
            },
        )
        self.assertEqual(res.status_code, 200, res.text)
        data = res.json()
        return data["id"], {"Authorization": f"Bearer {data['token']}"}

    def test_full_three_role_media_specialty_and_rbac_workflow(self):
        admin_id, admin_h = self._create_admin()
        doc_id, doc_h = self._register_doctor("cardiologist1", "Cardiology / Cardiovascular")
        pending_doc_id, pending_doc_h = self._register_doctor("pendingdoc2", "Internal Medicine")
        pat_a_id, pat_a_h = self._register_patient("patient_a1")
        pat_b_id, pat_b_h = self._register_patient("patient_b2")

        # 1. All 3 roles upload profile pictures
        for h in (admin_h, doc_h, pending_doc_h, pat_a_h, pat_b_h):
            r = self.client.post(
                "/api/media/me/upload",
                headers=h,
                json={"kind": "profile_picture", "filename": "avatar.png", "data_base64": _b64(PNG_BYTES, "image/png")},
            )
            self.assertEqual(r.status_code, 200, r.text)
            self.assertTrue(r.json()["summary"]["has_avatar"])

        # 2. Doctor uploads BMDC certificate (PDF); Patient A uploads NID (JPEG) and DOB (PDF)
        r_bmdc = self.client.post(
            "/api/media/me/upload",
            headers=doc_h,
            json={"kind": "bmdc_certificate", "filename": "bmdc.pdf", "data_base64": _b64(PDF_BYTES, "application/pdf")},
        )
        self.assertEqual(r_bmdc.status_code, 200, r_bmdc.text)
        self.assertIn("bmdc_certificate", r_bmdc.json()["summary"]["documents"])

        r_nid = self.client.post(
            "/api/media/me/upload",
            headers=pat_a_h,
            json={"kind": "nid_certificate", "filename": "nid.jpg", "data_base64": _b64(JPEG_BYTES, "image/jpeg")},
        )
        self.assertEqual(r_nid.status_code, 200, r_nid.text)

        r_dob = self.client.post(
            "/api/media/me/upload",
            headers=pat_a_h,
            json={"kind": "dob_certificate", "filename": "dob.pdf", "data_base64": _b64(PDF_BYTES, "application/pdf")},
        )
        self.assertEqual(r_dob.status_code, 200, r_dob.text)

        # 3. Role-type upload restrictions & magic-byte validation
        self.assertEqual(
            self.client.post(
                "/api/media/me/upload",
                headers=pat_a_h,
                json={"kind": "bmdc_certificate", "filename": "fake.pdf", "data_base64": _b64(PDF_BYTES, "application/pdf")},
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.post(
                "/api/media/me/upload",
                headers=doc_h,
                json={"kind": "nid_certificate", "filename": "fake.jpg", "data_base64": _b64(JPEG_BYTES, "image/jpeg")},
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.post(
                "/api/media/me/upload",
                headers=pat_a_h,
                json={"kind": "profile_picture", "filename": "evil.png", "data_base64": _b64(b"not-a-png", "image/png")},
            ).status_code,
            400,
        )

        # 4. Admin inspects doctor BMDC certificate + patient NID/DOB and approves doctor
        admin_dash = self.client.get("/api/admin/dashboard", headers=admin_h)
        self.assertEqual(admin_dash.status_code, 200)
        dash_json = admin_dash.json()
        self.assertTrue(dash_json["admin_has_avatar"])
        doc_row = next(d for d in dash_json["pending_doctors"] if d["id"] == doc_id)
        self.assertTrue(doc_row["has_avatar"])
        self.assertTrue(doc_row["has_bmdc_certificate"])
        self.assertEqual(doc_row["specialty"], "Cardiology / Cardiovascular")
        pat_row = next(p for p in dash_json["patient_accounts"] if p["id"] == pat_a_id)
        self.assertTrue(pat_row["has_avatar"])
        self.assertIn("nid_certificate", pat_row["documents"])
        self.assertIn("dob_certificate", pat_row["documents"])

        ver_detail = self.client.get(f"/api/admin/doctors/{doc_id}/verification", headers=admin_h)
        self.assertEqual(ver_detail.status_code, 200)
        self.assertTrue(ver_detail.json()["claimed_documents"][0]["file_uploaded"])
        self.assertFalse(ver_detail.json()["claimed_documents"][0]["independently_verified"])

        # Admin downloads doctor BMDC cert + patient NID/DOB certs (audit logged)
        self.assertEqual(
            self.client.get(f"/api/media/users/{doc_id}/documents/bmdc_certificate", headers=admin_h).status_code,
            200,
        )
        self.assertEqual(
            self.client.get(f"/api/media/users/{pat_a_id}/documents/nid_certificate", headers=admin_h).status_code,
            200,
        )
        self.assertEqual(
            self.client.get(f"/api/media/users/{pat_a_id}/documents/dob_certificate", headers=admin_h).status_code,
            200,
        )
        db = self.Session()
        audit_views = db.query(AuditLog).filter(AuditLog.action == "ADMIN_DOCUMENT_VIEWED").count()
        db.close()
        self.assertEqual(audit_views, 3)

        # Pending doctor is NOT visible in directory before approval
        pre_dir = self.client.get("/api/doctors/directory", headers=pat_a_h).json()["doctors"]
        self.assertEqual(pre_dir, [])

        # Admin approves cardiologist1
        approve_res = self.client.post(
            f"/api/admin/doctors/{doc_id}/review",
            headers=admin_h,
            json={"decision": "approved", "notes": "BMDC file and specialty reviewed."},
        )
        self.assertEqual(approve_res.status_code, 200, approve_res.text)

        # 5. Directory & Appointments list now expose specialty + avatar + BMDC-on-record for approved doctor ONLY
        post_dir = self.client.get("/api/doctors/directory", headers=pat_a_h).json()["doctors"]
        self.assertEqual(len(post_dir), 1)
        self.assertEqual(post_dir[0]["id"], doc_id)
        self.assertEqual(post_dir[0]["specialty"], "Cardiology / Cardiovascular")
        self.assertTrue(post_dir[0]["has_avatar"])
        self.assertTrue(post_dir[0]["has_bmdc_certificate"])

        # Public avatar works ONLY for approved doctor (404 for patient and pending doctor)
        self.assertEqual(self.client.get(f"/api/media/public/doctors/{doc_id}/avatar").status_code, 200)
        self.assertEqual(self.client.get(f"/api/media/public/doctors/{pending_doc_id}/avatar").status_code, 404)
        self.assertEqual(self.client.get(f"/api/media/public/doctors/{pat_a_id}/avatar").status_code, 404)

        # 6. Strict RBAC boundaries BEFORE appointment
        # Patient A can see approved doctor avatar, but NOT doctor's BMDC file
        self.assertEqual(self.client.get(f"/api/media/users/{doc_id}/avatar", headers=pat_a_h).status_code, 200)
        self.assertEqual(
            self.client.get(f"/api/media/users/{doc_id}/documents/bmdc_certificate", headers=pat_a_h).status_code,
            403,
        )
        # Patient B CANNOT see Patient A's avatar, NID, or DOB
        self.assertEqual(self.client.get(f"/api/media/users/{pat_a_id}/avatar", headers=pat_b_h).status_code, 403)
        self.assertEqual(
            self.client.get(f"/api/media/users/{pat_a_id}/documents/nid_certificate", headers=pat_b_h).status_code,
            403,
        )
        # Approved Doctor CANNOT see unrelated Patient A's avatar or NID/DOB
        self.assertEqual(self.client.get(f"/api/media/users/{pat_a_id}/avatar", headers=doc_h).status_code, 403)
        self.assertEqual(
            self.client.get(f"/api/media/users/{pat_a_id}/documents/nid_certificate", headers=doc_h).status_code,
            403,
        )
        self.assertEqual(self.client.get("/api/doctor/records", headers=doc_h).json()["patients"], [])

        # 7. Patient A books appointment -> Doctor sees patient avatar in queue -> Confirm unlocks records & messaging
        tomorrow = (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d")
        book = self.client.post(
            "/api/appointments",
            headers=pat_a_h,
            json={"doctor_id": doc_id, "kind": "general", "date": tomorrow, "time": "10:00", "note": "Heart check follow up"},
        )
        self.assertEqual(book.status_code, 200, book.text)
        appt_id = book.json()["id"]

        # Patient's appointment list shows doctor avatar + specialty
        mine = self.client.get("/api/appointments/mine", headers=pat_a_h).json()["appointments"]
        self.assertEqual(len(mine), 1)
        self.assertTrue(mine[0]["doctor_has_avatar"])
        self.assertEqual(mine[0]["doctor_specialty"], "Cardiology / Cardiovascular")

        # Doctor's appointment queue shows patient avatar, and doctor can now fetch patient avatar (NOT NID/DOB!)
        queue = self.client.get("/api/doctor/appointments", headers=doc_h).json()["appointments"]
        self.assertEqual(len(queue), 1)
        self.assertTrue(queue[0]["patient_has_avatar"])
        self.assertEqual(self.client.get(f"/api/media/users/{pat_a_id}/avatar", headers=doc_h).status_code, 200)
        self.assertEqual(
            self.client.get(f"/api/media/users/{pat_a_id}/documents/nid_certificate", headers=doc_h).status_code,
            403,
        )

        # Doctor confirms appointment -> Patient A appears in /api/doctor/records & messaging eligible_partners
        confirm = self.client.post(f"/api/doctor/appointments/{appt_id}/confirm", headers=doc_h)
        self.assertEqual(confirm.status_code, 200, confirm.text)
        records = self.client.get("/api/doctor/records", headers=doc_h).json()["patients"]
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0]["id"], pat_a_id)
        self.assertTrue(records[0]["has_avatar"])

        doc_threads = self.client.get("/api/messages/threads", headers=doc_h).json()
        self.assertEqual(len(doc_threads["eligible_partners"]), 1)
        self.assertTrue(doc_threads["eligible_partners"][0]["has_avatar"])

        pat_threads = self.client.get("/api/messages/threads", headers=pat_a_h).json()
        self.assertEqual(len(pat_threads["eligible_partners"]), 1)
        self.assertTrue(pat_threads["eligible_partners"][0]["has_avatar"])
        self.assertEqual(pat_threads["eligible_partners"][0]["specialty"], "Cardiology / Cardiovascular")

        # 8. Account deletion wipes uploaded user media files
        del_res = self.client.post(
            "/api/patient/deletion-request",
            headers=pat_b_h,
            json={"confirm_username": "patient_b2", "password": "PatientPass#2026!", "scope": "account"},
        )
        self.assertEqual(del_res.status_code, 200, del_res.text)
        self.assertEqual(del_res.json()["deleted"]["media_files"], 1)
        self.assertEqual(self.client.get(f"/api/media/users/{pat_b_id}/avatar", headers=admin_h).status_code, 404)


if __name__ == "__main__":
    unittest.main()
