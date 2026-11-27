"""Presentation and workflow rules for existing legacy Pima prediction rows."""
from fastapi import HTTPException


def archive_metadata(kind="diabetes"):
    if kind == "heart":
        return {"pathway": "cleveland", "historical_only": True,
                "model_status": "HISTORICAL_REFERRAL_COHORT",
                "warning_en": "Archived Cleveland referral-cohort score. General-population screening has no independent validation.",
                "warning_bn": "ক্লিভল্যান্ডের রেফারাল গবেষণার সংরক্ষিত স্কোর। সাধারণ জনগোষ্ঠীর স্ক্রিনিংয়ে এর স্বাধীন যাচাই হয়নি।"}
    return {
        "pathway": "pima",
        "historical_only": True,
        "model_status": "HISTORICAL_COMPROMISED",
        "warning_en": "Archived Pima result. Its training used the diabetes outcome to fill missing insulin. This score cannot guide care.",
        "warning_bn": "সংরক্ষিত পিমা ফল। প্রশিক্ষণে অনুপস্থিত ইনসুলিনের মান পূরণ করতে ডায়াবেটিসের ফল ব্যবহার করা হয়েছিল। চিকিৎসার সিদ্ধান্তে এই স্কোর ব্যবহার করা যায় না।",
    }


def pima_guideline(assessment_id, assessment_type):
    return (assessment_id or "").lower().startswith("d_") or (assessment_type or "").strip().lower() in {
        "diabetes", "diabetes assessment", "pima", "pima diabetes",
    }


def guideline_archive(assessment_id, assessment_type):
    if pima_guideline(assessment_id, assessment_type):
        return archive_metadata()
    if (assessment_id or "").lower().startswith("c_") or (assessment_type or "").strip().lower() in {
        "heart", "cardio", "cardiovascular", "cardiovascular assessment", "cleveland",
    }:
        return archive_metadata("heart")
    return {}


def reject_archive_use(kind="diabetes"):
    raise HTTPException(status_code=409, detail={
        "code": "CLEVELAND_HISTORICAL_RECORD_ONLY" if kind == "heart" else "PIMA_HISTORICAL_RECORD_ONLY",
        "message": archive_metadata(kind)["warning_en"],
    })
