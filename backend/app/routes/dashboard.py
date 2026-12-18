import json
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import User, PredictionRecord, CardioPredictionRecord, BangladeshScreeningRecord, AuditLog, ClinicalGuideline, ScreeningReview, Appointment, VerificationReview, BloodRequest, NoticeReport
from app.auth import age_from_iso, get_current_user
from app.services.care_access import authorized_patient_ids, doctor_can_access_patient
from app.services.notify import notify
from app.services.display_time import format_bangladesh_time
from app.services.user_media import get_user_media_summary, has_avatar

from app.services.pima_archive import archive_metadata, guideline_archive, reject_archive_use

router = APIRouter(tags=["Dashboard"])

# ==========================================
# 1. PATIENT DASHBOARD
# ==========================================
@router.get("/patient/dashboard")
def get_patient_dashboard(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    if (current_user.role or "").lower() != "patient" or getattr(current_user, "is_active", 1) == 0:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Active patient account required"
        )

    user_id = current_user.id
    measurements = []

    # Active saved Bangladesh DiaBD & WHO South Asia CVD screenings
    bd_q = (
        db.query(BangladeshScreeningRecord)
        .filter(BangladeshScreeningRecord.user_id == user_id)
        .order_by(BangladeshScreeningRecord.created_at.desc())
        .all()
    )
    for r in bd_q:
        feat_imp = []
        if r.explanation_json:
            try:
                feat_imp = json.loads(r.explanation_json)
            except Exception:
                feat_imp = []
        is_diabd = r.pathway == "diabd"
        measurements.append({
            "id": f"bd_{r.id}",
            "raw_id": r.id,
            "pathway": r.pathway,
            "historical_only": False,
            "type": "Bangladesh DiaBD Screening" if is_diabd else "WHO South Asia CVD Chart",
            "date": format_bangladesh_time(r.created_at, "%b %d, %Y, %I:%M %p BST"),
            "created_at": format_bangladesh_time(r.created_at, "%b %d, %Y"),
            "risk_level": r.risk_label,
            "risk_band": r.risk_band,
            "probability": round(r.screening_score_index, 1) if is_diabd and r.screening_score_index is not None else None,
            "screening_score_index": round(r.screening_score_index, 1) if is_diabd and r.screening_score_index is not None else None,
            "threshold_percent": r.threshold_percent if is_diabd else None,
            "flagged": bool(r.flagged) if is_diabd else None,
            "feature_importance": feat_imp,
            "inputs": {
                "age": r.age,
                "sex": r.sex,
                "bmi": r.bmi,
                "systolic_bp": r.systolic_bp,
                "diastolic_bp": r.diastolic_bp,
                "family_diabetes": r.family_diabetes,
                "smoker": r.smoker,
            },
            "raw_date": r.created_at,
        })

    # Diabetes records (archived historical Pima)
    diabetes_q = (
        db.query(PredictionRecord)
        .filter(PredictionRecord.user_id == user_id)
        .order_by(PredictionRecord.created_at.desc())
        .all()
    )
    for r in diabetes_q:
        feat_imp = None
        if r.feature_importance:
            try:
                feat_imp = json.loads(r.feature_importance)
            except Exception:
                feat_imp = r.feature_importance

        measurements.append({
            "id": r.id,
            "type": "Diabetes",
            "date": format_bangladesh_time(r.created_at, "%b %d, %Y, %I:%M %p BST"),
            "created_at": format_bangladesh_time(r.created_at, "%b %d, %Y"),
            **archive_metadata(),
            "archived_result": {"risk_level": r.risk_level, "score": r.risk_probability_percentage,
                                "feature_importance": feat_imp},
            "raw_date": r.created_at
        })

    # Cardio records
    cardio_q = (
        db.query(CardioPredictionRecord)
        .filter(CardioPredictionRecord.user_id == user_id)
        .order_by(CardioPredictionRecord.created_at.desc())
        .all()
    )
    for r in cardio_q:
        feat_imp = None
        if r.feature_importance:
            try:
                feat_imp = json.loads(r.feature_importance)
            except Exception:
                feat_imp = r.feature_importance

        measurements.append({
            "id": r.id,
            "type": "Cardiovascular",
            "date": format_bangladesh_time(r.created_at, "%b %d, %Y, %I:%M %p BST"),
            "created_at": format_bangladesh_time(r.created_at, "%b %d, %Y"),
            **archive_metadata("heart"),
            "archived_result": {"risk_level": r.risk_level, "score": r.risk_probability_percentage,
                                "feature_importance": feat_imp},
            "raw_date": r.created_at
        })

    # Sort by stored timestamps, not localized display strings that cross midnight.
    measurements.sort(key=lambda x: str(x.get("raw_date", "")), reverse=True)

    # Doctor Clinical Guidelines for this patient
    guidelines_q = (
        db.query(ClinicalGuideline)
        .filter(ClinicalGuideline.patient_id == user_id)
        .order_by(ClinicalGuideline.created_at.desc())
        .all()
    )
    doctor_guidelines = []
    for g in guidelines_q:
        doc_user = db.query(User).filter(User.id == g.doctor_id).first() if g.doctor_id else None
        doctor_guidelines.append({
            "id": g.id,
            "doctor_id": g.doctor_id,
            "doctor_name": g.doctor_name,
            "doctor_specialty": doc_user.specialty if doc_user else "",
            "doctor_has_avatar": has_avatar(g.doctor_id) if g.doctor_id else False,
            "assessment_type": g.assessment_type,
            "assessment_id": g.assessment_id,
            **guideline_archive(g.assessment_id, g.assessment_type),
            "guideline": g.guideline_text,
            "date": format_bangladesh_time(g.created_at, "%b %d, %Y, %I:%M %p BST")
        })

    my_media = get_user_media_summary(current_user.id)

    return {
        "user_profile": {
            "id": current_user.id,
            "username": current_user.username,
            "full_name": current_user.full_name or current_user.name or current_user.username,
            "name": current_user.full_name or current_user.name or current_user.username,
            "role": current_user.role,
            "email": current_user.email,
            "blood_group": current_user.blood_group,
            "district": current_user.district or "Dhaka",
            "sex": current_user.sex,
            "date_of_birth": current_user.date_of_birth,
            "age": age_from_iso(current_user.date_of_birth),
            "active_warning": current_user.active_warning,
            "has_avatar": my_media["has_avatar"],
            "documents": my_media["documents"],
        },
        "measurements": measurements,
        "doctor_guidelines": doctor_guidelines
    }


# ==========================================
# 2. ADMIN DASHBOARD
# ==========================================
class WarningPayload(BaseModel):
    warning: str

@router.get("/admin/dashboard")
def get_admin_dashboard(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user or current_user.role.lower() != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")

    patients = db.query(User).filter(User.role == "patient").all()
    patient_list = []
    active_count = 0
    disabled_count = 0

    for p in patients:
        is_act = getattr(p, "is_active", 1)
        if is_act == 1:
            active_count += 1
        else:
            disabled_count += 1

        p_media = get_user_media_summary(p.id)
        patient_list.append({
            "id": p.id,
            "name": p.full_name or p.name or p.username,
            "username": p.username,
            "email": p.email,
            "blood_group": p.blood_group or "O+",
            "account_status": "Active" if is_act == 1 else "Disabled",
            "is_active": is_act == 1,
            "active_warning": p.active_warning or "None",
            "warning": p.active_warning,
            "has_avatar": p_media["has_avatar"],
            "documents": p_media["documents"],
        })

    bd_count = db.query(BangladeshScreeningRecord).count()
    d_count = db.query(PredictionRecord).count()
    c_count = db.query(CardioPredictionRecord).count()
    total_records = bd_count + d_count + c_count

    audits = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(15).all()
    audit_list = []
    for a in audits:
        audit_list.append({
            "id": a.id,
            "action": a.action,
            "details": a.details,
            "actor": f"user:{a.user_id}" if a.user_id is not None else "system",
            "timestamp": a.created_at.strftime("%Y-%m-%d %H:%M") if a.created_at else "Recent",
            "status": "Verified"
        })

    all_doctors = db.query(User).filter(User.role == "doctor").order_by(User.id.desc()).all()
    doctor_rows = []
    pending_docs = 0
    approved_docs = 0
    info_req_docs = 0
    for doctor in all_doctors:
        v_status = (doctor.verification_status or "pending").lower()
        if v_status == "pending":
            pending_docs += 1
        elif v_status == "approved":
            approved_docs += 1
        elif v_status == "information_requested":
            info_req_docs += 1
        latest_rev = (
            db.query(VerificationReview)
            .filter(VerificationReview.doctor_id == doctor.id)
            .order_by(VerificationReview.id.desc())
            .first()
        )
        d_media = get_user_media_summary(doctor.id)
        doctor_rows.append({
            "id": doctor.id,
            "name": doctor.full_name or doctor.name or doctor.username,
            "username": doctor.username,
            "bmdc_number": doctor.bmdc_number,
            "specialty": doctor.specialty,
            "workplace": doctor.workplace,
            "verification_status": doctor.verification_status or "pending",
            "is_active": getattr(doctor, "is_active", 1) == 1,
            "latest_review_note": latest_rev.notes if latest_rev else None,
            "has_avatar": d_media["has_avatar"],
            "has_bmdc_certificate": "bmdc_certificate" in d_media["documents"],
            "documents": d_media["documents"],
        })

    active_appointments_count = db.query(Appointment).filter(
        Appointment.status.in_(["pending", "confirmed", "reschedule_requested"])
    ).count()
    reported_notices_count = db.query(NoticeReport.notice_id).distinct().count()
    open_blood_requests_count = db.query(BloodRequest).filter(
        BloodRequest.status.in_(["Open", "submitted", "under_review"])
    ).count()

    return {
        "admin_id": current_user.id,
        "admin_has_avatar": has_avatar(current_user.id),
        "admin_name": current_user.full_name or current_user.name or current_user.username,
        "active_patients": active_count,
        "disabled_patients": disabled_count,
        "current_health_records": total_records,
        "bangladesh_screenings_count": bd_count,
        "archived_pima_records": d_count,
        "archived_cleveland_records": c_count,
        "pending_doctors_count": pending_docs,
        "approved_doctors_count": approved_docs,
        "info_requested_doctors_count": info_req_docs,
        "active_appointments_count": active_appointments_count,
        "reported_notices_count": reported_notices_count,
        "open_blood_requests_count": open_blood_requests_count,
        "patient_accounts": patient_list,
        "audit_history": audit_list,
        "pending_doctors": doctor_rows,
    }

@router.post("/admin/users/{user_id}/toggle-status")
def toggle_user_status(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user or current_user.role.lower() != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    current_status = getattr(user, "is_active", 1)
    user.is_active = 0 if current_status == 1 else 1
    db.commit()

    action_text = "Enabled" if user.is_active == 1 else "Disabled"
    audit = AuditLog(
        user_id=current_user.id,
        action=f"USER_{action_text.upper()}",
        details=f"Admin {current_user.username} {action_text.lower()} user {user.username}"
    )
    db.add(audit)
    db.commit()

    return {"message": f"User status updated to {action_text}"}

@router.post("/admin/users/{user_id}/send-warning")
def send_patient_warning(
    user_id: int,
    payload: WarningPayload,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user or current_user.role.lower() != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    patient = db.query(User).filter(User.id == user_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Save directly to patient's record so it displays in their dashboard
    patient.active_warning = payload.warning.strip()
    
    audit = AuditLog(
        user_id=current_user.id,
        action="WARNING_ISSUED",
        details=f"Warning to {patient.username}: {payload.warning}"
    )
    db.add(audit)
    notify(
        db,
        patient.id,
        "admin",
        "Account notice",
        "অ্যাকাউন্ট নোটিশ",
        "An administrator posted a notice on your dashboard.",
        "অ্যাডমিনিস্ট্রেটর আপনার ড্যাশবোর্ডে একটি নোটিশ দিয়েছে।",
        "/dashboard?section=profile",
    )
    db.commit()

    return {"message": "Warning dispatched successfully to patient dashboard"}

@router.post("/admin/users/{user_id}/clear-warning")
def clear_patient_warning(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user or current_user.role.lower() != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    patient = db.query(User).filter(User.id == user_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    patient.active_warning = None
    db.add(AuditLog(
        user_id=current_user.id,
        action="WARNING_CLEARED",
        details=f"Admin {current_user.username} cleared warning for {patient.username}",
    ))
    notify(
        db,
        patient.id,
        "admin",
        "Account notice cleared",
        "অ্যাকাউন্ট নোটিশ প্রত্যাহার করা হয়েছে",
        "An administrator cleared the compliance notice from your dashboard.",
        "অ্যাডমিনিস্ট্রেটর আপনার ড্যাশবোর্ড থেকে নোটিশটি সরিয়ে নিয়েছেন।",
        "/dashboard?section=profile",
    )
    db.commit()
    return {"message": "Warning cleared successfully"}


# ==========================================
# 3. DOCTOR PORTAL RECORDS & ADVICE
# ==========================================
class DoctorGuidelinePayload(BaseModel):
    patient_id: int
    assessment_type: str
    assessment_id: Optional[str] = None
    guideline: str

@router.post("/doctor/assign-guideline")
def assign_clinical_guideline(
    payload: DoctorGuidelinePayload,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user or current_user.role.lower() not in ["doctor", "admin"] or getattr(current_user, "is_active", 1) == 0:
        raise HTTPException(status_code=403, detail="Doctor access required")
    if current_user.role.lower() == "doctor" and (current_user.verification_status or "") != "approved":
        raise HTTPException(status_code=403, detail="Your doctor account is waiting for admin review.")

    patient = db.query(User).filter(User.id == payload.patient_id, User.role == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    if current_user.role.lower() == "doctor" and not doctor_can_access_patient(db, current_user, patient.id):
        raise HTTPException(status_code=404, detail="Patient not found")

    existing = None
    if (archived := guideline_archive(payload.assessment_id, payload.assessment_type)):
        reject_archive_use("heart" if archived["pathway"] == "cleveland" else "diabetes")
    if payload.assessment_id:
        existing = db.query(ClinicalGuideline).filter(
            ClinicalGuideline.patient_id == patient.id,
            ClinicalGuideline.assessment_id == payload.assessment_id,
        ).first()
    if existing and existing.doctor_id != current_user.id and current_user.role.lower() != "admin":
        raise HTTPException(status_code=403, detail="Another clinician already recorded this review")

    doc_name = current_user.full_name or current_user.name or current_user.username
    if not doc_name.lower().startswith("dr."):
        doc_name = f"Dr. {doc_name}"

    if existing and (archived := guideline_archive(existing.assessment_id, existing.assessment_type)):
        reject_archive_use("heart" if archived["pathway"] == "cleveland" else "diabetes")

    if existing:
        existing.guideline_text = payload.guideline.strip()
        existing.doctor_name = doc_name
        existing.created_at = datetime.utcnow()
    else:
        new_guideline = ClinicalGuideline(
            patient_id=patient.id,
            doctor_id=current_user.id,
            doctor_name=doc_name,
            assessment_type=payload.assessment_type,
            assessment_id=payload.assessment_id,
            guideline_text=payload.guideline.strip()
        )
        db.add(new_guideline)

    if payload.assessment_id and "_" in payload.assessment_id:
        prefix, raw_id = payload.assessment_id.split("_", 1)
        if raw_id.isdigit():
            rec_kind = "diabetes" if prefix == "d" else "heart" if prefix == "c" else None
            if rec_kind:
                open_reviews = db.query(ScreeningReview).filter(
                    ScreeningReview.patient_id == patient.id,
                    ScreeningReview.record_kind == rec_kind,
                    ScreeningReview.record_id == int(raw_id),
                    ScreeningReview.status != "seen",
                ).all()
                for rev in open_reviews:
                    rev.status = "seen"
    
    audit = AuditLog(
        user_id=current_user.id,
        action="DOCTOR_GUIDELINE_ISSUED",
        details=f"Guideline recorded for assessment type {payload.assessment_type}",
    )
    db.add(audit)
    notify(
        db,
        patient.id,
        "guideline",
        "A doctor recorded a guideline",
        "একজন ডাক্তার গাইডলাইন লিখেছেন",
        "Open your dashboard to read the screening follow-up note.",
        "স্ক্রিনিং ফলো-আপ নোট পড়তে ড্যাশবোর্ড খুলুন।",
        "/dashboard",
    )
    db.commit()

    return {"message": "Clinical guideline attached and sent to patient dashboard successfully"}


@router.delete("/patient/my-data")
def delete_my_screening_data(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    raise HTTPException(
        status_code=400,
        detail="Use POST /api/patient/deletion-request with your username. A token alone cannot delete records.",
    )


class DoctorReviewPayload(BaseModel):
    decision: str
    notes: Optional[str] = None
    checklist: Optional[dict] = None


class DoctorResubmitPayload(BaseModel):
    bmdc_number: str
    specialty: str
    workplace: str
    note: Optional[str] = ""


@router.post("/doctor/resubmit-verification")
def resubmit_doctor_verification(
    payload: DoctorResubmitPayload,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    if not current_user or (current_user.role or "").lower() != "doctor" or getattr(current_user, "is_active", 1) == 0:
        raise HTTPException(status_code=403, detail="Doctor account required.")
    if (current_user.verification_status or "").lower() == "approved":
        raise HTTPException(status_code=400, detail="Your doctor account has already passed admin review.")
    bmdc = (payload.bmdc_number or "").strip()[:40]
    spec = (payload.specialty or "").strip()[:80]
    work = (payload.workplace or "").strip()[:150]
    if len(bmdc) < 3 or len(spec) < 3 or len(work) < 3:
        raise HTTPException(status_code=400, detail="Enter valid BMDC registration text, specialty, and workplace.")
    current_user.bmdc_number = bmdc
    current_user.specialty = spec
    current_user.workplace = work
    current_user.verification_status = "pending"
    db.add(AuditLog(
        user_id=current_user.id,
        action="DOCTOR_VERIFICATION_RESUBMITTED",
        details=f"Doctor {current_user.id} updated claimed registration details for admin review",
    ))
    for admin in db.query(User).filter(User.role == "admin", User.is_active == 1).all():
        notify(
            db,
            admin.id,
            "verification",
            "Doctor verification resubmitted",
            "ডাক্তার যাচাইয়ের তথ্য পুনরায় জমা হয়েছে",
            "Open the doctor verification workspace to review updated credentials.",
            "আপডেট করা তথ্য দেখতে ডাক্তার যাচাইকরণ ট্যাব খুলুন।",
            "/admin/dashboard?tab=doctors",
        )
    db.commit()
    return {
        "verification_status": "pending",
        "independently_verified": False,
        "message": "Updated registration details sent for admin review.",
    }


@router.post("/admin/doctors/{user_id}/review")
def review_doctor(
    user_id: int,
    payload: DoctorReviewPayload,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    if not current_user or current_user.role.lower() != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    doctor = db.query(User).filter(User.id == user_id, User.role == "doctor").first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    decision = payload.decision.lower()
    if decision not in {"approved", "rejected", "information_requested"}:
        raise HTTPException(status_code=400, detail="Decision must be approved, rejected, or information_requested.")
    doctor.verification_status = decision
    if decision == "rejected":
        held = db.query(Appointment).filter(
            Appointment.doctor_id == doctor.id,
            Appointment.status.in_(["pending", "confirmed"]),
        ).all()
        for item in held:
            item.status = "cancelled"
            item.doctor_slot = None
            item.patient_slot = None
            item.decided_at = datetime.utcnow()
    db.add(VerificationReview(
        doctor_id=doctor.id,
        admin_id=current_user.id,
        decision=decision,
        notes=(payload.notes or "").strip() or None,
        checklist_json=json.dumps(payload.checklist or {"independent_registry_check": False}),
    ))
    db.add(AuditLog(
        user_id=current_user.id,
        action="DOCTOR_REVIEW",
        details=f"Admin set doctor {doctor.id} to {decision}",
    ))
    notify(
        db,
        doctor.id,
        "verification",
        f"Verification {decision.replace('_', ' ')}",
        f"যাচাই {decision}",
        "Open your doctor dashboard to read the review status. Approval is not a government seal.",
        "রিভিউয়ের অবস্থা দেখতে ডাক্তার ড্যাশবোর্ড খুলুন। অনুমোদন সরকারি সিল নয়।",
        "/doctor/dashboard",
    )
    db.commit()
    return {"message": f"Doctor marked {decision}.", "independently_verified": False}

@router.get("/doctor/records")
def get_doctor_records(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    if not current_user or current_user.role.lower() not in ["doctor", "admin"] or getattr(current_user, "is_active", 1) == 0:
        raise HTTPException(status_code=403, detail="Doctor access required")
    latest_review = None
    if current_user.role.lower() == "doctor":
        latest_review = (
            db.query(VerificationReview)
            .filter(VerificationReview.doctor_id == current_user.id)
            .order_by(VerificationReview.id.desc())
            .first()
        )
    if current_user.role.lower() == "doctor" and (current_user.verification_status or "") != "approved":
        return {
            "patients": [],
            "verification_status": current_user.verification_status or "pending",
            "latest_review_note": latest_review.notes if latest_review else None,
            "latest_review_decision": latest_review.decision if latest_review else None,
        }

    if current_user.role.lower() == "admin":
        patients = db.query(User).filter(User.role == "patient").all()
    else:
        allowed_ids = authorized_patient_ids(db, current_user.id)
        patients = (
            db.query(User).filter(User.id.in_(allowed_ids), User.role == "patient").all()
            if allowed_ids else []
        )
    patient_cases = []

    for p in patients:
        assessments = []

        # Find existing guidelines for this patient
        existing_guidelines = {
            g.assessment_id: g.guideline_text 
            for g in db.query(ClinicalGuideline).filter(ClinicalGuideline.patient_id == p.id).all()
        }

        # Active saved Bangladesh DiaBD & WHO South Asia CVD screenings
        bd_recs = (
            db.query(BangladeshScreeningRecord)
            .filter(BangladeshScreeningRecord.user_id == p.id)
            .order_by(BangladeshScreeningRecord.created_at.desc())
            .all()
        )
        for r in bd_recs:
            shap_data = []
            if r.explanation_json:
                try:
                    shap_data = json.loads(r.explanation_json)
                except Exception:
                    shap_data = []
            aid = f"bd_{r.id}"
            is_diabd = r.pathway == "diabd"
            metrics = [
                {"label": "Age", "value": f"{r.age}"},
                {"label": "BMI", "value": f"{r.bmi if r.bmi is not None else '—'}"},
                {"label": "Systolic BP", "value": f"{r.systolic_bp if r.systolic_bp is not None else '—'}"},
            ]
            if is_diabd:
                metrics.append({"label": "Diastolic BP", "value": f"{r.diastolic_bp if r.diastolic_bp is not None else '—'}"})
                metrics.append({"label": "Index", "value": f"{round(r.screening_score_index, 1) if r.screening_score_index is not None else '—'}/100"})
            else:
                metrics.append({"label": "Smoker", "value": "Yes" if r.smoker else "No"})
                metrics.append({"label": "10-yr Band", "value": r.risk_band or "—"})

            assessments.append({
                "id": aid,
                "pathway": r.pathway,
                "historical_only": False,
                "type": "Bangladesh DiaBD Screening" if is_diabd else "WHO South Asia CVD Chart",
                "risk_level": r.risk_label,
                "date": format_bangladesh_time(r.created_at, "%Y-%m-%d %H:%M BST"),
                "status": "Reviewed" if aid in existing_guidelines else "Pending Review",
                "existing_advice": existing_guidelines.get(aid, ""),
                "metrics": metrics,
                "shapData": shap_data,
            })

        # Diabetes (archived historical Pima)
        d_recs = (
            db.query(PredictionRecord)
            .filter(PredictionRecord.user_id == p.id)
            .order_by(PredictionRecord.created_at.desc())
            .all()
        )
        for r in d_recs:
            shap_data = []
            if r.feature_importance:
                try:
                    shap_data = json.loads(r.feature_importance)
                except Exception:
                    shap_data = []

            aid = f"d_{r.id}"

            assessments.append({
                "id": aid,
                "type": "Diabetes Assessment",
                **archive_metadata(),
                "archived_result": {"risk_level": r.risk_level, "score": r.risk_probability_percentage,
                                    "feature_importance": shap_data},
                "date": format_bangladesh_time(r.created_at, "%Y-%m-%d %H:%M BST"),
                "status": "Archived",
                "existing_advice": existing_guidelines.get(aid, ""),
                "metrics": [
                    {"label": "Glucose", "value": r.glucose},
                    {"label": "BP", "value": r.blood_pressure},
                    {"label": "BMI", "value": r.bmi},
                    {"label": "Insulin", "value": r.insulin},
                    {"label": "Age", "value": r.age}
                ],
                "shapData": shap_data
            })

        # Cardio
        c_recs = (
            db.query(CardioPredictionRecord)
            .filter(CardioPredictionRecord.user_id == p.id)
            .order_by(CardioPredictionRecord.created_at.desc())
            .all()
        )
        for r in c_recs:
            shap_data = []
            if r.feature_importance:
                try:
                    shap_data = json.loads(r.feature_importance)
                except Exception:
                    shap_data = []

            aid = f"c_{r.id}"

            assessments.append({
                "id": aid,
                "type": "Cardiovascular Assessment",
                **archive_metadata("heart"),
                "archived_result": {"risk_level": r.risk_level, "score": r.risk_probability_percentage, "feature_importance": shap_data},
                "date": format_bangladesh_time(r.created_at, "%Y-%m-%d %H:%M BST"),
                "status": "Archived",
                "existing_advice": existing_guidelines.get(aid, ""),
                "metrics": [
                    {"label": "Resting BP", "value": f"{r.trestbps or 0}"},
                    {"label": "Cholesterol", "value": f"{r.chol or 0}"},
                    {"label": "Max HR", "value": f"{r.thalach or 0}"},
                    {"label": "ST Depr.", "value": f"{r.oldpeak or 0}"},
                    {"label": "Age", "value": f"{r.age or 0}"}
                ],
                "shapData": shap_data
            })

        total_records = len(assessments)
        has_confirmed_appt = (
            db.query(Appointment)
            .filter(
                Appointment.patient_id == p.id,
                Appointment.doctor_id == current_user.id,
                Appointment.status == "confirmed",
            )
            .first()
            is not None
            if current_user.role.lower() == "doctor"
            else False
        )

        risk_level = "Unassessed"
        risk_badge = "No eligible screening"
        if bd_recs:
            bands = {(r.risk_band or "").lower() for r in bd_recs}
            if bands & {"high", "20_to_30", "over_30"}:
                risk_level = "Critical"
                risk_badge = "Elevated Screening Flag"
            elif bands & {"moderate", "10_to_20"}:
                risk_level = "Moderate"
                risk_badge = "Moderate Screening Band"
            else:
                risk_level = "Stable"
                risk_badge = "Lower Screening Band"

        patient_cases.append({
            "id": p.id,
            "name": p.full_name or p.name or p.username,
            "blood_group": p.blood_group or "O+",
            "has_avatar": has_avatar(p.id),
            "has_confirmed_appointment": has_confirmed_appt,
            "riskLevel": risk_level,
            "riskBadge": risk_badge,
            "totalRecords": total_records,
            "assessments": assessments
        })

    db.add(AuditLog(
        user_id=current_user.id,
        action="DOCTOR_PANEL_VIEW",
        details=f"authorized_patient_count={len(patient_cases)}",
    ))
    db.commit()
    return {
        "patients": patient_cases,
        "verification_status": current_user.verification_status or "approved",
        "latest_review_note": latest_review.notes if latest_review else None,
        "latest_review_decision": latest_review.decision if latest_review else None,
    }
