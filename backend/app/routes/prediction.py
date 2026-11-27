from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.models import PredictionRecord, CardioPredictionRecord, ScreeningReview, User
from app.auth import get_current_user
from app.services.care_access import doctor_can_access_patient
from app.services.diabetes_service import SYNTHETIC_PROFILES, run_synthetic_profile
from app.services.model_service import CLEVELAND_PROFILES, run_cleveland_demo

from app.services.pima_archive import archive_metadata, reject_archive_use

router = APIRouter(tags=["Prediction"])

class ReviewPayload(BaseModel):
    kind: str
    record_id: int


def _approved_doctor(user: Optional[User]) -> bool:
    return bool(user) and (user.role or "").lower() == "doctor" and (user.verification_status or "").lower() == "approved"


@router.get("/shap-importance")
def fetch_shap_importance(model: str = "cardio"):
    return {
        "source": "model_weight",
        "note": "Global feature coefficients from the trained model. This is not a personal SHAP explanation.",
        "model": model,
        "features": [],
    }


@router.post("/predict", deprecated=True, status_code=410)
@router.post("/predict/diabetes", deprecated=True, status_code=410)
def retired_pima_screening():
    raise HTTPException(status_code=410, detail={
        "code": "PIMA_SYNTHETIC_ONLY",
        "message": "Personal Pima screening is closed. Only fixed synthetic research examples are available.",
    })


async def _fixture_id(request: Request, profiles, error_code: str) -> str:
    # Reject extra inputs without reflecting submitted health values in validation errors.
    try:
        payload = await request.json()
    except (ValueError, UnicodeError):
        payload = None
    if (request.query_params or not isinstance(payload, dict) or set(payload) != {"profile_id"}
            or not isinstance(payload["profile_id"], str) or payload["profile_id"] not in profiles):
        raise HTTPException(status_code=422, detail={"code": error_code,
                            "message": "Choose one predefined synthetic profile."})
    return payload["profile_id"]


@router.post("/research/pima/demo", openapi_extra={"requestBody": {
    "required": True, "content": {"application/json": {"schema": {
        "type": "object", "additionalProperties": False, "required": ["profile_id"],
        "properties": {"profile_id": {"type": "string", "enum": list(SYNTHETIC_PROFILES)}},
    }}},
}})
async def pima_demo(request: Request):
    profile_id = await _fixture_id(request, SYNTHETIC_PROFILES, "PIMA_INVALID_PROFILE")
    try:
        return await run_in_threadpool(run_synthetic_profile, profile_id)
    except Exception as exc:
        raise HTTPException(status_code=503, detail={"code": "PIMA_DEMO_UNAVAILABLE"}) from exc


@router.post("/predict/cardio", deprecated=True, status_code=410)
def retired_cleveland_screening():
    raise HTTPException(status_code=410, detail={"code": "CLEVELAND_SYNTHETIC_ONLY",
                        "message": "The Cleveland referral-cohort model accepts only invented demonstration profiles."})


@router.post("/research/cleveland/demo", openapi_extra={"requestBody": {
    "required": True, "content": {"application/json": {"schema": {
        "type": "object", "additionalProperties": False, "required": ["profile_id"],
        "properties": {"profile_id": {"type": "string", "enum": list(CLEVELAND_PROFILES)}},
    }}},
}})
async def cleveland_demo(request: Request):
    profile_id = await _fixture_id(request, CLEVELAND_PROFILES, "CLEVELAND_INVALID_PROFILE")
    try:
        return await run_in_threadpool(run_cleveland_demo, profile_id)
    except Exception as exc:
        raise HTTPException(status_code=503, detail={"code": "CLEVELAND_DEMO_UNAVAILABLE"}) from exc


def _owned_record(db: Session, user: User, kind: str, record_id: int):
    if kind == "diabetes":
        return db.query(PredictionRecord).filter(
            PredictionRecord.id == record_id,
            PredictionRecord.user_id == user.id,
        ).first()
    if kind == "heart":
        return db.query(CardioPredictionRecord).filter(
            CardioPredictionRecord.id == record_id,
            CardioPredictionRecord.user_id == user.id,
        ).first()
    return None


@router.post("/reviews")
def request_review(
    payload: ReviewPayload,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    if not current_user or (current_user.role or "").lower() != "patient":
        raise HTTPException(status_code=403, detail="Sign in as a patient to ask a verified doctor.")
    kind = (payload.kind or "").strip().lower()
    record = _owned_record(db, current_user, kind, payload.record_id)
    if not record:
        raise HTTPException(status_code=404, detail="That saved screening was not found on your account.")
    reject_archive_use(kind)


@router.get("/doctor/reviews")
def list_reviews(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    if not _approved_doctor(current_user):
        raise HTTPException(status_code=403, detail="Only an approved doctor can see screening review requests.")
    rows = db.query(ScreeningReview).order_by(ScreeningReview.id.desc()).limit(50).all()
    payload = []
    for row in rows:
        patient = db.query(User).filter(User.id == row.patient_id).first()
        if not patient or not doctor_can_access_patient(db, current_user, patient.id):
            continue
        record = _owned_record(db, patient, row.record_kind, row.record_id)
        if not record:
            continue
        payload.append({
            "id": row.id,
            "status": row.status,
            "kind": row.record_kind,
            "record_id": row.record_id,
            "assessment_id": f"{'d' if row.record_kind == 'diabetes' else 'c'}_{row.record_id}",
            "patient_id": patient.id,
            "patient_name": (patient.full_name or patient.name or patient.username or "Patient"),
            **archive_metadata(row.record_kind),
            "created_at": row.created_at.strftime("%Y-%m-%d") if row.created_at else "",
        })
    return {"reviews": payload}


@router.post("/doctor/reviews/{review_id}/seen")
def mark_review_seen(
    review_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    if not _approved_doctor(current_user):
        raise HTTPException(status_code=403, detail="Only an approved doctor can mark a screening as seen.")
    review = db.query(ScreeningReview).filter(ScreeningReview.id == review_id).first()
    if not review or not doctor_can_access_patient(db, current_user, review.patient_id):
        raise HTTPException(status_code=404, detail="Review request not found.")
    reject_archive_use(review.record_kind)
