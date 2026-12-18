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
from app.models.models import User
from app.models.phase2 import Phase2Base

PNG_BYTES = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
    b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01"
    b"\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
)


def _b64(raw: bytes, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}"


class PublicDoctorNoticesRelationshipTests(unittest.TestCase):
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

    def _add_user(
        self,
        role: str,
        username: str,
        status: str = "approved",
        is_active: int = 1,
        specialty: str = "Cardiology / Cardiovascular",
        workplace: str = "Dhaka Heart Care",
    ):
        db = self.Session()
        user = User(
            username=username,
            email=f"{username}@example.com",
            full_name=username.replace("_", " ").title(),
            name=username.replace("_", " ").title(),
            password_hash=get_password_hash("StrongPass#2026!"),
            role=role,
            verification_status=status if role == "doctor" else "not_required",
            is_active=is_active,
            bmdc_number="A-55123" if role == "doctor" else None,
            specialty=specialty if role == "doctor" else None,
            workplace=workplace if role == "doctor" else None,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        uid = user.id
        db.close()
        token = create_access_token({"sub": str(uid), "username": username, "role": role})
        return uid, {"Authorization": f"Bearer {token}"}

    def test_doctor_publish_guest_public_view_and_moderation_lifecycle(self):
        admin_id, admin_h = self._add_user("admin", "notice_admin")
        doc_id, doc_h = self._add_user("doctor", "dr_rahman", status="approved")
        other_doc_id, other_doc_h = self._add_user("doctor", "dr_karim", status="approved")
        pending_doc_id, pending_doc_h = self._add_user("doctor", "dr_pending", status="pending")
        disabled_doc_id, disabled_doc_h = self._add_user("doctor", "dr_disabled", status="approved", is_active=0)
        pat_id, pat_h = self._add_user("patient", "patient_reader")

        # Upload doctor avatar so public notice displays avatar cleanly for guests
        up = self.client.post(
            "/api/media/me/upload",
            headers=doc_h,
            json={"kind": "profile_picture", "filename": "doc.png", "data_base64": _b64(PNG_BYTES, "image/png")},
        )
        self.assertEqual(up.status_code, 200, up.text)

        article_payload = {
            "title": "Home Blood Pressure Tracking for Adults in Bangladesh",
            "category": "Cardiovascular Health",
            "content": (
                "Measure blood pressure while seated calmly after five minutes of rest. "
                "Keep a weekly log and bring it to your clinic visit for review."
            ),
        }

        # 1. Guest, patient, admin, pending doctor, and disabled doctor CANNOT publish
        self.assertEqual(self.client.post("/api/notices", json=article_payload).status_code, 401)
        self.assertEqual(self.client.post("/api/notices", json=article_payload, headers=pat_h).status_code, 403)
        self.assertEqual(self.client.post("/api/notices", json=article_payload, headers=admin_h).status_code, 403)
        self.assertEqual(self.client.post("/api/notices", json=article_payload, headers=pending_doc_h).status_code, 403)
        self.assertEqual(self.client.post("/api/notices", json=article_payload, headers=disabled_doc_h).status_code, 403)

        # 2. Approved active doctor publishes a public health article/notice
        published = self.client.post("/api/notices", json=article_payload, headers=doc_h)
        self.assertEqual(published.status_code, 200, published.text)
        notice_id = published.json()["id"]

        # 3. Unauthenticated guest sees the published notice immediately without login
        guest_res = self.client.get("/api/notices")
        self.assertEqual(guest_res.status_code, 200, guest_res.text)
        notices = guest_res.json()["notices"]
        self.assertEqual(len(notices), 1)
        item = notices[0]
        self.assertEqual(item["id"], notice_id)
        self.assertEqual(item["title"], article_payload["title"])
        self.assertEqual(item["category"], "Cardiovascular Health")
        self.assertEqual(item["doctor_specialty"], "Cardiology / Cardiovascular")
        self.assertEqual(item["doctor_workplace"], "Dhaka Heart Care")
        self.assertTrue(item["doctor_has_avatar"])
        self.assertFalse(item["can_reply"])

        # Guest can load the approved doctor's public avatar without login
        avatar_res = self.client.get(f"/api/media/public/doctors/{doc_id}/avatar")
        self.assertEqual(avatar_res.status_code, 200)

        # 4. Guest with an expired or invalid Bearer token STILL sees public notices (HTTP 200)
        expired_token = create_access_token(
            {"sub": str(pat_id), "username": "patient_reader", "role": "patient"},
            expires_delta=timedelta(minutes=-10),
        )
        stale_res = self.client.get("/api/notices", headers={"Authorization": f"Bearer {expired_token}"})
        self.assertEqual(stale_res.status_code, 200, stale_res.text)
        self.assertEqual(len(stale_res.json()["notices"]), 1)
        self.assertFalse(stale_res.json()["notices"][0]["can_reply"])

        invalid_res = self.client.get("/api/notices", headers={"Authorization": "Bearer totally-invalid-token"})
        self.assertEqual(invalid_res.status_code, 200, invalid_res.text)
        self.assertEqual(len(invalid_res.json()["notices"]), 1)

        # 5. Guest cannot reply or report without signing in
        self.assertEqual(
            self.client.post(f"/api/notices/{notice_id}/replies", json={"content": "Thank you for this guide!"}).status_code,
            401,
        )
        self.assertEqual(
            self.client.post(f"/api/notices/{notice_id}/report", json={"reason": "This notice needs review by admin."}).status_code,
            401,
        )

        # 6. Patient and publishing doctor can reply; unrelated doctor cannot; guest sees public replies
        pat_reply = self.client.post(
            f"/api/notices/{notice_id}/replies",
            headers=pat_h,
            json={"content": "Is morning before breakfast a good time to check BP?"},
        )
        self.assertEqual(pat_reply.status_code, 200, pat_reply.text)
        reply_id = pat_reply.json()["id"]

        other_doc_reply = self.client.post(
            f"/api/notices/{notice_id}/replies",
            headers=other_doc_h,
            json={"content": "Another doctor trying to reply here."},
        )
        self.assertEqual(other_doc_reply.status_code, 403)

        doc_reply = self.client.post(
            f"/api/notices/{notice_id}/replies",
            headers=doc_h,
            json={"content": "Yes, checking at a consistent morning and evening time is helpful."},
        )
        self.assertEqual(doc_reply.status_code, 200, doc_reply.text)

        guest_after_replies = self.client.get("/api/notices").json()["notices"][0]
        self.assertEqual(len(guest_after_replies["replies"]), 2)

        # 7. Patient dashboard API stays isolated (does not inject public notices feed)
        pat_dash = self.client.get("/api/patient/dashboard", headers=pat_h)
        self.assertEqual(pat_dash.status_code, 200, pat_dash.text)
        self.assertNotIn("notices", pat_dash.json())

        # 8. Admin moderation: hiding reply or notice immediately removes it from public guest view
        hide_reply = self.client.post(f"/api/admin/replies/{reply_id}/hide", headers=admin_h)
        self.assertEqual(hide_reply.status_code, 200)
        self.assertTrue(hide_reply.json()["hidden"])
        guest_after_reply_hide = self.client.get("/api/notices").json()["notices"][0]
        self.assertEqual(len(guest_after_reply_hide["replies"]), 1)

        hide_notice = self.client.post(f"/api/admin/notices/{notice_id}/hide", headers=admin_h)
        self.assertEqual(hide_notice.status_code, 200)
        self.assertTrue(hide_notice.json()["hidden"])
        self.assertEqual(self.client.get("/api/notices").json()["notices"], [])

        # Unhiding restores public guest visibility
        unhide_notice = self.client.post(f"/api/admin/notices/{notice_id}/hide", headers=admin_h)
        self.assertEqual(unhide_notice.status_code, 200)
        self.assertFalse(unhide_notice.json()["hidden"])
        self.assertEqual(len(self.client.get("/api/notices").json()["notices"]), 1)


if __name__ == "__main__":
    unittest.main()
