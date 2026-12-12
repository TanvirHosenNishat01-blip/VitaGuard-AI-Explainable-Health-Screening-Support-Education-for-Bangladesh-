"""Authenticated and relationship-scoped user profile picture and document endpoints."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database.database import get_db
from app.models.models import Appointment, AuditLog, ClinicalGuideline, User
from app.services.care_access import doctor_can_access_patient
from app.services.user_media import (
    delete_user_media_item,
    get_user_media_file,
    get_user_media_summary,
    save_user_media,
)

router = APIRouter(tags=["User media & documents"])

DOCUMENT_KINDS = {"bmdc_certificate", "nid_certificate", "dob_certificate"}


class MediaUploadPayload(BaseModel):
    kind: str
    data_base64: str
    filename: Optional[str] = None
    content_type: Optional[str] = None


def _is_approved_doctor(user: Optional[User]) -> bool:
    return bool(
        user
        and (user.role or "").lower() == "doctor"
        and (user.verification_status or "").lower() == "approved"
        and user.is_active == 1
    )


def _can_view_avatar(db: Session, viewer: User, target: User) -> bool:
    if viewer.id == target.id:
        return True
    viewer_role = (viewer.role or "").lower()
    target_role = (target.role or "").lower()

    if viewer_role == "admin":
        return True

    # Approved active doctors appear in the directory, booking lists, guidelines, and health notices.
    if _is_approved_doctor(target):
        return True

    # An approved doctor can view a patient's avatar only when they have a care or appointment relationship.
    if _is_approved_doctor(viewer) and target_role == "patient":
        if doctor_can_access_patient(db, viewer, target.id):
            return True
        has_appt = (
            db.query(Appointment)
            .filter(
                Appointment.doctor_id == viewer.id,
                Appointment.patient_id == target.id,
                Appointment.status.in_(["pending", "confirmed", "reschedule_requested", "completed"]),
            )
            .first()
            is not None
        )
        return has_appt

    # A patient can view a doctor's avatar if they share an appointment or guideline.
    if viewer_role == "patient" and target_role == "doctor":
        has_appt = (
            db.query(Appointment)
            .filter(Appointment.patient_id == viewer.id, Appointment.doctor_id == target.id)
            .first()
            is not None
        )
        if has_appt:
            return True
        has_guideline = (
            db.query(ClinicalGuideline)
            .filter(ClinicalGuideline.patient_id == viewer.id, ClinicalGuideline.doctor_id == target.id)
            .first()
            is not None
        )
        return has_guideline

    return False


@router.get("/media/me")
def my_media_summary(current_user: User = Depends(get_current_user)):
    return get_user_media_summary(current_user.id)


@router.post("/media/me/upload")
def upload_my_media(
    payload: MediaUploadPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = save_user_media(
        user_id=current_user.id,
        role=current_user.role or "patient",
        kind=payload.kind,
        data_base64=payload.data_base64,
        filename=payload.filename,
        content_type=payload.content_type,
    )
    db.add(
        AuditLog(
            user_id=current_user.id,
            action="USER_MEDIA_UPLOADED",
            details=f"kind={payload.kind};bytes={entry['size_bytes']}",
        )
    )
    db.commit()
    return {
        "uploaded": True,
        "item": {
            "kind": entry["kind"],
            "original_name": entry["original_name"],
            "mime_type": entry["mime_type"],
            "size_bytes": entry["size_bytes"],
            "uploaded_at": entry["uploaded_at"],
            "independently_verified": False,
        },
        "summary": get_user_media_summary(current_user.id),
    }


@router.delete("/media/me/{kind}")
def remove_my_media(
    kind: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    removed = delete_user_media_item(current_user.id, kind)
    if removed:
        db.add(
            AuditLog(
                user_id=current_user.id,
                action="USER_MEDIA_REMOVED",
                details=f"kind={kind}",
            )
        )
        db.commit()
    return {"removed": removed, "summary": get_user_media_summary(current_user.id)}


@router.get("/media/users/{user_id}/avatar")
def get_user_avatar(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Profile picture not found.")
    if not _can_view_avatar(db, current_user, target):
        raise HTTPException(status_code=403, detail="Not authorized to view this profile picture.")
    media = get_user_media_file(target.id, "profile_picture")
    if not media:
        raise HTTPException(status_code=404, detail="Profile picture not found.")
    raw, mime_type, _ = media
    return Response(
        content=raw,
        media_type=mime_type,
        headers={"Cache-Control": "private, max-age=60"},
    )


@router.get("/media/public/doctors/{doctor_id}/avatar")
def get_public_doctor_avatar(
    doctor_id: int,
    db: Session = Depends(get_db),
):
    target = db.query(User).filter(User.id == doctor_id).first()
    if not _is_approved_doctor(target):
        raise HTTPException(status_code=404, detail="Doctor profile picture not found.")
    media = get_user_media_file(target.id, "profile_picture")
    if not media:
        raise HTTPException(status_code=404, detail="Doctor profile picture not found.")
    raw, mime_type, _ = media
    return Response(
        content=raw,
        media_type=mime_type,
        headers={"Cache-Control": "public, max-age=120"},
    )


@router.get("/media/users/{user_id}/documents/{kind}")
def get_user_document(
    user_id: int,
    kind: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if kind not in DOCUMENT_KINDS:
        raise HTTPException(status_code=400, detail="Unsupported document category.")
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="Document not found.")

    viewer_role = (current_user.role or "").lower()
    if current_user.id != target.id and viewer_role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only the document owner or an administrator can inspect verification documents.",
        )

    media = get_user_media_file(target.id, kind)
    if not media:
        raise HTTPException(status_code=404, detail="Document has not been uploaded.")

    if viewer_role == "admin" and current_user.id != target.id:
        db.add(
            AuditLog(
                user_id=current_user.id,
                action="ADMIN_DOCUMENT_VIEWED",
                details=f"target_user={target.id};kind={kind}",
            )
        )
        db.commit()

    raw, mime_type, original_name = media
    return Response(
        content=raw,
        media_type=mime_type,
        headers={
            "Content-Disposition": f'inline; filename="{original_name}"',
            "Cache-Control": "private, no-store",
        },
    )
