"""Filesystem-backed user profile picture and verification document storage.

Stores uploaded files outside the SQLite database so the frozen database schema
and protected database artifact remain unchanged. Every upload is validated by
role, byte size, and magic bytes, and served only through relationship-checked
API endpoints.
"""

from __future__ import annotations

import base64
import binascii
import hashlib
import json
import os
import re
import shutil
from datetime import datetime
from pathlib import Path
from typing import Optional

from fastapi import HTTPException

BACKEND_DIR = Path(__file__).resolve().parents[2]
DEFAULT_UPLOAD_ROOT = BACKEND_DIR / "uploads" / "user_media"

AVATAR_MAX_BYTES = 2 * 1024 * 1024  # 2 MB
DOC_MAX_BYTES = 5 * 1024 * 1024     # 5 MB

IMAGE_MIMES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

DOCUMENT_MIMES = {
    **IMAGE_MIMES,
    "application/pdf": ".pdf",
}

MEDIA_RULES = {
    "profile_picture": {
        "roles": {"patient", "doctor", "admin"},
        "mimes": IMAGE_MIMES,
        "max_bytes": AVATAR_MAX_BYTES,
        "label": "Profile picture",
    },
    "bmdc_certificate": {
        "roles": {"doctor"},
        "mimes": DOCUMENT_MIMES,
        "max_bytes": DOC_MAX_BYTES,
        "label": "BMDC registration certificate",
    },
    "nid_certificate": {
        "roles": {"patient"},
        "mimes": DOCUMENT_MIMES,
        "max_bytes": DOC_MAX_BYTES,
        "label": "National ID (NID) document",
    },
    "dob_certificate": {
        "roles": {"patient"},
        "mimes": DOCUMENT_MIMES,
        "max_bytes": DOC_MAX_BYTES,
        "label": "Birth / DOB certificate",
    },
}

SAFE_NAME_RE = re.compile(r"[^A-Za-z0-9._-]+")
DATA_URL_RE = re.compile(r"^data:([^;]+);base64,(.+)$", re.DOTALL)


def upload_root() -> Path:
    custom = os.getenv("VITAGUARD_UPLOAD_DIR", "").strip()
    return Path(custom) if custom else DEFAULT_UPLOAD_ROOT


def _user_dir(user_id: int) -> Path:
    return upload_root() / f"user_{int(user_id)}"


def _manifest_path(user_id: int) -> Path:
    return _user_dir(user_id) / "manifest.json"


def _read_manifest(user_id: int) -> dict:
    path = _manifest_path(user_id)
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def _write_manifest(user_id: int, manifest: dict) -> None:
    udir = _user_dir(user_id)
    udir.mkdir(parents=True, exist_ok=True)
    _manifest_path(user_id).write_text(
        json.dumps(manifest, indent=2, sort_keys=True),
        encoding="utf-8",
    )


def _detect_mime_from_magic(raw: bytes) -> Optional[str]:
    if len(raw) >= 3 and raw[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if len(raw) >= 8 and raw[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if len(raw) >= 12 and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return "image/webp"
    if len(raw) >= 5 and raw[:5] == b"%PDF-":
        return "application/pdf"
    return None


def _sanitize_original_name(name: Optional[str], fallback: str) -> str:
    cleaned = SAFE_NAME_RE.sub("_", (name or "").strip()).strip("._")
    return cleaned[:100] if cleaned else fallback


def decode_media_payload(data_base64: str) -> bytes:
    text = (data_base64 or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="File content is required.")
    match = DATA_URL_RE.match(text)
    if match:
        text = match.group(2).strip()
    try:
        return base64.b64decode(text, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(status_code=400, detail="Invalid base64 file encoding.")


def save_user_media(
    user_id: int,
    role: str,
    kind: str,
    data_base64: str,
    filename: Optional[str] = None,
    content_type: Optional[str] = None,
) -> dict:
    rule = MEDIA_RULES.get(kind)
    if not rule:
        raise HTTPException(status_code=400, detail="Unsupported upload category.")

    role_norm = (role or "").strip().lower()
    if role_norm not in rule["roles"]:
        raise HTTPException(
            status_code=403,
            detail=f"Your account role ({role_norm}) cannot upload {rule['label'].lower()}.",
        )

    raw = decode_media_payload(data_base64)
    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(raw) > rule["max_bytes"]:
        max_mb = rule["max_bytes"] // (1024 * 1024)
        raise HTTPException(
            status_code=413,
            detail=f"{rule['label']} exceeds the {max_mb} MB size limit.",
        )

    detected_mime = _detect_mime_from_magic(raw)
    if not detected_mime or detected_mime not in rule["mimes"]:
        allowed = ", ".join(sorted(rule["mimes"].values()))
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported or invalid file content for {rule['label']}. Allowed formats: {allowed}.",
        )

    ext = rule["mimes"][detected_mime]
    udir = _user_dir(user_id)
    udir.mkdir(parents=True, exist_ok=True)

    # Remove any previous file for this kind (in case extension changed).
    for existing in udir.glob(f"{kind}.*"):
        try:
            existing.unlink()
        except OSError:
            pass

    stored_name = f"{kind}{ext}"
    target = udir / stored_name
    target.write_bytes(raw)

    entry = {
        "kind": kind,
        "filename": stored_name,
        "original_name": _sanitize_original_name(filename, stored_name),
        "mime_type": detected_mime,
        "size_bytes": len(raw),
        "sha256": hashlib.sha256(raw).hexdigest(),
        "uploaded_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    }

    manifest = _read_manifest(user_id)
    manifest[kind] = entry
    _write_manifest(user_id, manifest)
    return entry


def delete_user_media_item(user_id: int, kind: str) -> bool:
    if kind not in MEDIA_RULES:
        raise HTTPException(status_code=400, detail="Unsupported upload category.")
    manifest = _read_manifest(user_id)
    removed = kind in manifest
    udir = _user_dir(user_id)
    if udir.is_dir():
        for existing in udir.glob(f"{kind}.*"):
            try:
                existing.unlink()
                removed = True
            except OSError:
                pass
    if kind in manifest:
        del manifest[kind]
        _write_manifest(user_id, manifest)
    return removed


def delete_all_user_media(user_id: int) -> int:
    manifest = _read_manifest(user_id)
    count = len(manifest)
    udir = _user_dir(user_id)
    if udir.is_dir():
        shutil.rmtree(udir, ignore_errors=True)
    return count


def get_user_media_meta(user_id: int, kind: str) -> Optional[dict]:
    manifest = _read_manifest(user_id)
    entry = manifest.get(kind)
    if not isinstance(entry, dict):
        return None
    stored_name = entry.get("filename")
    if not stored_name:
        return None
    file_path = _user_dir(user_id) / stored_name
    if not file_path.is_file():
        return None
    return entry


def has_avatar(user_id: int) -> bool:
    return get_user_media_meta(user_id, "profile_picture") is not None


def get_user_media_summary(user_id: int) -> dict:
    avatar = get_user_media_meta(user_id, "profile_picture")
    docs = {}
    for doc_kind in ("bmdc_certificate", "nid_certificate", "dob_certificate"):
        meta = get_user_media_meta(user_id, doc_kind)
        if meta:
            docs[doc_kind] = {
                "kind": doc_kind,
                "original_name": meta.get("original_name"),
                "mime_type": meta.get("mime_type"),
                "size_bytes": meta.get("size_bytes"),
                "uploaded_at": meta.get("uploaded_at"),
                "independently_verified": False,
            }
    return {
        "has_avatar": avatar is not None,
        "avatar_updated_at": avatar.get("uploaded_at") if avatar else None,
        "documents": docs,
    }


def get_user_media_file(user_id: int, kind: str) -> Optional[tuple[bytes, str, str]]:
    meta = get_user_media_meta(user_id, kind)
    if not meta:
        return None
    file_path = _user_dir(user_id) / meta["filename"]
    if not file_path.is_file():
        return None
    return (
        file_path.read_bytes(),
        meta.get("mime_type") or "application/octet-stream",
        meta.get("original_name") or meta["filename"],
    )
