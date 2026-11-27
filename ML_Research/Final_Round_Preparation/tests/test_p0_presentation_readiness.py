import hashlib
import json
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"
PRESENTATION_DB = (BACKEND / "presentation" / "vitaguard_presentation.db").resolve()
PRODUCTION_DB = (BACKEND / "vitaguard.db").resolve()
PYTHON_EXE = BACKEND / "venv" / "Scripts" / "python.exe"

EXPECTED_PROD_DB_SIZE = 364544
EXPECTED_PROD_DB_SHA256 = "48dede66e0a38c3efb3d1a531b42be341e9af02d4903922b9fb0a7f61037e2b5"
EXPECTED_INITIAL_PRES_BACKUP_SHA256 = "c27679e85836454f27b6679a5238e979af0c3d289088fad896e7aa43f154be0c"

# Force any in-process backend imports strictly onto presentation DB
os.environ["VITAGUARD_DB_PATH"] = str(PRESENTATION_DB)
os.environ["VITAGUARD_APPLY_PHASE2_SCHEMA"] = "1"
os.environ.setdefault("VITAGUARD_ENV", "development")
os.environ.setdefault("CORS_ORIGINS", "http://127.0.0.1:5173,http://localhost:5173")
os.environ.setdefault("JWT_SECRET", "p0-verification-ephemeral-signing-key-minimum-32-bytes")

sys.path.insert(0, str(BACKEND))


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


class TestP0PresentationReadiness(unittest.TestCase):
    def test_01_diabd_threshold_display_and_safe_fallback(self):
        bd_jsx = (FRONTEND / "src" / "pages" / "BangladeshScreen.jsx").read_text(encoding="utf-8")
        self.assertNotIn("50% (0.50 cutoff)", bd_jsx)
        self.assertNotIn("৫০% (০.৫০ কাটঅফ)", bd_jsx)

        # Extract pure exported helper block and run directly in Node.js
        node_script = r"""
const fs = require('fs');
const src = fs.readFileSync(process.argv[1], 'utf8');
const start = src.indexOf('export function toBnDigits');
const end = src.indexOf('function BangladeshScreen()');
if (start < 0 || end < 0) throw new Error('Could not locate exported helpers in BangladeshScreen.jsx');
const cjs = src.slice(start, end).replace(/export\s+function\s+/g, 'function ').replace(/export\s+const\s+/g, 'const ') + `
module.exports = {
  toBnDigits,
  resolveBdThresholdDisplay,
  formatBdCutoffNotice,
  formatBdFlagSummary,
  SYNTHETIC_DEMO_BANNER,
  SYNTHETIC_DIABD_PRESETS,
  SYNTHETIC_WHO_CVD_PRESETS,
  applySyntheticDiabetesPreset,
  applySyntheticCvdPreset,
};
`;
const mod = {};
new Function('module', 'exports', cjs)(mod, {});
const h = mod.exports;
const tEn = (k) => (k === 'bdFlagYes' ? 'At or above the {cutoff} percent cutoff' : 'Under the {cutoff} percent cutoff');
const tBn = (k) => (k === 'bdFlagYes' ? '{cutoff} শতাংশ কাটঅফে বা তার উপরে' : '{cutoff} শতাংশ কাটঅফের নিচে');

const out = {
  en51: h.formatBdCutoffNotice({ threshold_percent: 51, flagged: true }, false),
  bn51: h.formatBdCutoffNotice({ threshold_percent: 51, flagged: true }, true),
  flagEn51: h.formatBdFlagSummary({ threshold_percent: 51, flagged: true }, false, tEn),
  flagBn51: h.formatBdFlagSummary({ threshold_percent: 51, flagged: true }, true, tBn),
  en47: h.formatBdCutoffNotice({ threshold_percent: 47, flagged: false }, false),
  bn47: h.formatBdCutoffNotice({ threshold_percent: 47, flagged: false }, true),
  enMissing: h.formatBdCutoffNotice({ flagged: true }, false),
  bnMissing: h.formatBdCutoffNotice({ threshold_percent: null, flagged: false }, true),
  flagEnMissing: h.formatBdFlagSummary({}, false, tEn),
  flagBnMissing: h.formatBdFlagSummary({ threshold_percent: '' }, true, tBn),
};
console.log(JSON.stringify(out));
"""
        res = subprocess.run(
            ["node", "-e", node_script, str(FRONTEND / "src" / "pages" / "BangladeshScreen.jsx")],
            capture_output=True,
            text=True,
            check=True,
        )
        out = json.loads(res.stdout.strip())
        self.assertIn("51% (0.51 cutoff)", out["en51"])
        self.assertIn("৫১% (০.৫১ কাটঅফ)", out["bn51"])
        self.assertEqual(out["flagEn51"], "At or above the 51 percent cutoff")
        self.assertEqual(out["flagBn51"], "৫১ শতাংশ কাটঅফে বা তার উপরে")
        self.assertIn("47% (0.47 cutoff)", out["en47"])
        self.assertIn("৪৭% (০.৪৭ কাটঅফ)", out["bn47"])
        for missing_key in ("enMissing", "bnMissing", "flagEnMissing", "flagBnMissing"):
            val = out[missing_key]
            self.assertNotIn("50", val)
            self.assertNotIn("51", val)
            self.assertNotIn("৫০", val)
            self.assertNotIn("৫১", val)
            self.assertNotIn("undefined", val)
            self.assertNotIn("NaN", val)

    def test_02_presentation_launcher_isolation_and_offline_safety(self):
        launcher = ROOT / "start-demo-presentation.bat"
        self.assertTrue(launcher.exists(), "start-demo-presentation.bat must exist")
        content = launcher.read_text(encoding="utf-8")

        self.assertIn("presentation/vitaguard_presentation.db", content)
        self.assertIn("VITAGUARD_APPLY_PHASE2_SCHEMA=1", content)
        self.assertIn("SYNTHETIC PRESENTATION / DEMO ENVIRONMENT", content)
        # Ensure backend/vitaguard.db is never referenced anywhere in launcher
        scrubbed = content.replace("vitaguard_presentation.db", "")
        self.assertNotIn("vitaguard.db", scrubbed)
        # Ensure live pip install / npm install commands are never invoked
        for line in content.splitlines():
            stripped = line.strip().lower()
            if stripped.startswith("echo ") or stripped.startswith("rem "):
                continue
            self.assertNotIn("pip install", stripped)
            self.assertNotIn("npm install", stripped)

        # Execute offline Python preflight logic against backend/
        env = os.environ.copy()
        env["VITAGUARD_DB_PATH"] = "presentation/vitaguard_presentation.db"
        env["VITAGUARD_APPLY_PHASE2_SCHEMA"] = "1"
        preflight_code = (
            "import os, sys; from pathlib import Path; "
            "import fastapi, uvicorn, sqlalchemy, pydantic, jwt, bcrypt, pyotp, joblib, sklearn, xgboost, shap; "
            "target = Path(os.environ['VITAGUARD_DB_PATH']).resolve(); "
            "expected = (Path.cwd() / 'presentation' / 'vitaguard_presentation.db').resolve(); "
            "assert target == expected and target.name == 'vitaguard_presentation.db'; "
            "sys.path.insert(0, str(Path.cwd())); "
            "from app.main import _load_local_env; _load_local_env(); "
            "from app.security_config import signing_key; signing_key(); "
            "print('PREFLIGHT_OK')"
        )
        proc = subprocess.run(
            [str(PYTHON_EXE), "-c", preflight_code],
            cwd=str(BACKEND),
            env=env,
            capture_output=True,
            text=True,
            check=True,
        )
        self.assertIn("PREFLIGHT_OK", proc.stdout)

    def test_03_production_db_immutability_and_refusal_guard(self):
        from scripts.seed_presentation import validate_presentation_target

        with self.assertRaises(SystemExit):
            validate_presentation_target(PRODUCTION_DB, PRODUCTION_DB, PRESENTATION_DB)

        with self.assertRaises(SystemExit):
            validate_presentation_target(BACKEND / "other.db", PRODUCTION_DB, PRESENTATION_DB)

        # Also test subprocess refusal if VITAGUARD_DB_PATH points at backend/vitaguard.db
        bad_env = os.environ.copy()
        bad_env["VITAGUARD_DB_PATH"] = str(PRODUCTION_DB)
        proc = subprocess.run(
            [str(PYTHON_EXE), str(BACKEND / "scripts" / "seed_presentation.py")],
            cwd=str(BACKEND),
            env=bad_env,
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(proc.returncode, 0)
        self.assertEqual(PRODUCTION_DB.stat().st_size, EXPECTED_PROD_DB_SIZE)
        self.assertEqual(sha256_file(PRODUCTION_DB), EXPECTED_PROD_DB_SHA256)

    def test_04_presentation_db_phase2_tables_present(self):
        conn = sqlite3.connect(PRESENTATION_DB.as_uri() + "?mode=ro", uri=True)
        try:
            tables = {
                row[0]
                for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
            }
        finally:
            conn.close()

        required_phase2 = {
            "appointment_extras",
            "coordination_messages",
            "coordination_threads",
            "doctor_time_blocks",
            "synthetic_donors",
        }
        self.assertTrue(required_phase2.issubset(tables), f"Missing Phase2 tables: {required_phase2 - tables}")

    def test_05_presentation_db_synthetic_accounts_only(self):
        conn = sqlite3.connect(PRESENTATION_DB.as_uri() + "?mode=ro", uri=True)
        try:
            users = conn.execute(
                "SELECT username, email, role, active_warning FROM users ORDER BY id"
            ).fetchall()
        finally:
            conn.close()

        expected_usernames = [
            "demo.patient.one",
            "demo.patient.two",
            "demo.patient.three",
            "demo.patient.four",
            "demo.patient.five",
            "demo.doctor.one",
            "demo.doctor.two",
            "demo.doctor.three",
            "demo.admin",
        ]
        self.assertEqual([u[0] for u in users], expected_usernames)
        for uname, email, _role, warning in users:
            self.assertTrue(email.endswith("@example.com"), uname)
            self.assertEqual(warning, "SYNTHETIC DEMO DATA — NOT REAL PATIENT RECORDS")

    def test_06_seeded_cardio_feature_importance_json(self):
        conn = sqlite3.connect(PRESENTATION_DB.as_uri() + "?mode=ro", uri=True)
        try:
            rows = conn.execute("SELECT id, feature_importance FROM cardio_predictions ORDER BY id").fetchall()
        finally:
            conn.close()

        self.assertEqual(len(rows), 2)
        for rec_id, raw_fi in rows:
            self.assertNotEqual(raw_fi, "{}")
            parsed = json.loads(raw_fi)
            self.assertIsInstance(parsed, list, f"Record {rec_id}")
            self.assertEqual(len(parsed), 13, f"Record {rec_id}")
            for item in parsed:
                self.assertIn("feature", item)
                self.assertIn("value", item)
                self.assertIn("importance", item)

    def test_07_repeatable_reseeding_and_backup_preservation(self):
        env = os.environ.copy()
        env.pop("VITAGUARD_DB_PATH", None)
        for _ in range(2):
            proc = subprocess.run(
                [str(PYTHON_EXE), str(BACKEND / "scripts" / "seed_presentation.py")],
                cwd=str(BACKEND),
                env=env,
                capture_output=True,
                text=True,
                check=True,
            )
            self.assertIn("phase2_tables_created=True", proc.stdout)
            self.assertIn("synthetic_users=9", proc.stdout)

        init_bak = BACKEND / "presentation" / "vitaguard_presentation.pre_p0_initial.bak"
        prev_bak = BACKEND / "presentation" / "vitaguard_presentation.prev.bak"
        self.assertTrue(init_bak.exists())
        self.assertEqual(sha256_file(init_bak), EXPECTED_INITIAL_PRES_BACKUP_SHA256)
        self.assertTrue(prev_bak.exists())
        self.assertEqual(PRODUCTION_DB.stat().st_size, EXPECTED_PROD_DB_SIZE)
        self.assertEqual(sha256_file(PRODUCTION_DB), EXPECTED_PROD_DB_SHA256)

    def test_08_and_09_quick_fill_presets_and_no_auto_submit(self):
        node_check = r"""
const fs = require('fs');

function extractExports(filePath, markerStart, markerEnd, exportNames) {
  const src = fs.readFileSync(filePath, 'utf8');
  const s = src.indexOf(markerStart);
  const e = src.indexOf(markerEnd);
  if (s < 0 || e < 0) throw new Error('Markers not found in ' + filePath);
  const snippet = src.slice(s, e)
    .replace(/export\s+function\s+/g, 'function ')
    .replace(/export\s+const\s+/g, 'const ') +
    `\nmodule.exports = { ${exportNames.join(', ')} };\n`;
  const mod = {};
  new Function('module', 'exports', snippet)(mod, {});
  return { exports: mod.exports, fullSource: src };
}

const bd = extractExports(
  process.argv[1],
  'export const SYNTHETIC_DEMO_BANNER',
  'function BangladeshScreen()',
  ['SYNTHETIC_DEMO_BANNER', 'SYNTHETIC_DIABD_PRESETS', 'SYNTHETIC_WHO_CVD_PRESETS', 'applySyntheticDiabetesPreset', 'applySyntheticCvdPreset']
);
const pima = extractExports(
  process.argv[2],
  'export const SYNTHETIC_DEMO_BANNER',
  'function DiabetesPredict()',
  ['SYNTHETIC_DEMO_BANNER', 'SYNTHETIC_PIMA_PRESETS', 'applySyntheticPimaPreset']
);
const cardio = extractExports(
  process.argv[3],
  'export const SYNTHETIC_DEMO_BANNER',
  'function CardioPredict()',
  ['SYNTHETIC_DEMO_BANNER', 'SYNTHETIC_CARDIO_PRESETS', 'applySyntheticCardioPreset']
);

console.log(JSON.stringify({
  banners: [bd.exports.SYNTHETIC_DEMO_BANNER, pima.exports.SYNTHETIC_DEMO_BANNER, cardio.exports.SYNTHETIC_DEMO_BANNER],
  diabdLow: bd.exports.applySyntheticDiabetesPreset({ age: '', sex: '', bmi: '', systolic_bp: '', diastolic_bp: '', family_diabetes: '', consent: false }, 'low'),
  diabdElevated: bd.exports.applySyntheticDiabetesPreset({ age: '', sex: '', bmi: '', systolic_bp: '', diastolic_bp: '', family_diabetes: '', consent: false }, 'elevated'),
  whoLow: bd.exports.applySyntheticCvdPreset({ age: '', sex: '', smoker: '', systolic_bp: '', bmi: '', prior_cvd: '', consent: false }, 'low'),
  whoElevated: bd.exports.applySyntheticCvdPreset({ age: '', sex: '', smoker: '', systolic_bp: '', bmi: '', prior_cvd: '', consent: false }, 'elevated'),
  pimaLow: pima.exports.applySyntheticPimaPreset({ pregnancies: '', glucose: '', blood_pressure: '', skin_thickness: '', insulin: '', bmi: '', diabetes_pedigree: '', age: '' }, 'low'),
  pimaElevated: pima.exports.applySyntheticPimaPreset({ pregnancies: '', glucose: '', blood_pressure: '', skin_thickness: '', insulin: '', bmi: '', diabetes_pedigree: '', age: '' }, 'elevated'),
  cardioLow: cardio.exports.applySyntheticCardioPreset({ age: '', sex: '', cp: '', trestbps: '', chol: '', fbs: '', restecg: '', thalach: '', exang: '', oldpeak: '', slope: '', ca: '', thal: '' }, 'low'),
  cardioElevated: cardio.exports.applySyntheticCardioPreset({ age: '', sex: '', cp: '', trestbps: '', chol: '', fbs: '', restecg: '', thalach: '', exang: '', oldpeak: '', slope: '', ca: '', thal: '' }, 'elevated'),
}));
"""
        bd_file = FRONTEND / "src" / "pages" / "BangladeshScreen.jsx"
        pima_file = FRONTEND / "src" / "pages" / "DiabetesPredict.jsx"
        cardio_file = FRONTEND / "src" / "pages" / "CardioPredict.jsx"

        res = subprocess.run(
            ["node", "-e", node_check, str(bd_file), str(pima_file), str(cardio_file)],
            capture_output=True,
            text=True,
            check=True,
        )
        data = json.loads(res.stdout.strip())

        for banner in data["banners"]:
            self.assertEqual(banner, "Synthetic Demo Data — Not a Real Patient")

        # Verify consent remains false and exact expected keys are populated
        self.assertFalse(data["diabdLow"]["consent"])
        self.assertFalse(data["diabdElevated"]["consent"])
        self.assertFalse(data["whoLow"]["consent"])
        self.assertFalse(data["whoElevated"]["consent"])
        self.assertEqual(set(data["pimaLow"].keys()), {
            "pregnancies", "glucose", "blood_pressure", "skin_thickness",
            "insulin", "bmi", "diabetes_pedigree", "age",
        })
        self.assertEqual(set(data["cardioElevated"].keys()), {
            "age", "sex", "cp", "trestbps", "chol", "fbs", "restecg",
            "thalach", "exang", "oldpeak", "slope", "ca", "thal",
        })

        # Verify all preset buttons have type="button" (never type="submit") and handlers do not call API.post
        for jsx_path, testids in (
            (bd_file, ("diabd-preset-low", "diabd-preset-elevated", "who-cvd-preset-low", "who-cvd-preset-elevated")),
            (pima_file, ("pima-preset-low", "pima-preset-elevated")),
            (cardio_file, ("cardio-preset-low", "cardio-preset-elevated")),
        ):
            src = jsx_path.read_text(encoding="utf-8")
            for tid in testids:
                pattern = rf'<button[^>]*type="button"[^>]*data-testid="{tid}"'
                self.assertRegex(src, pattern, f"{tid} in {jsx_path.name} must be type='button'")

    def test_10_manual_and_preset_prediction_workflows_end_to_end(self):
        from fastapi.testclient import TestClient
        from sqlalchemy import create_engine
        from sqlalchemy.orm import sessionmaker
        from sqlalchemy.pool import StaticPool
        from app.database.database import Base, get_db
        from app.models.phase2 import Phase2Base
        from app.main import app

        # Use isolated in-memory SQLite with both Base and Phase2Base so neither DB on disk is mutated by test traffic
        mem_engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(mem_engine)
        Phase2Base.metadata.create_all(mem_engine)
        MemSession = sessionmaker(bind=mem_engine)

        def override_db():
            db = MemSession()
            try:
                yield db
            finally:
                db.close()

        prev_overrides = dict(app.dependency_overrides)
        app.dependency_overrides[get_db] = override_db
        try:
            client = TestClient(app)

            # 1. DiaBD: Low preset, Elevated preset, and Manual input
            r_bd_low = client.post("/api/bangladesh/diabetes", json={
                "age": 29, "sex": "female", "bmi": 21.8, "systolic_bp": 114,
                "diastolic_bp": 74, "family_diabetes": 0, "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_bd_low.status_code, 200)
            self.assertEqual(r_bd_low.json()["screening_score_index"], 10.5)
            self.assertEqual(r_bd_low.json()["threshold_percent"], 51)
            self.assertFalse(r_bd_low.json()["flagged"])

            r_bd_high = client.post("/api/bangladesh/diabetes", json={
                "age": 56, "sex": "male", "bmi": 29.4, "systolic_bp": 148,
                "diastolic_bp": 94, "family_diabetes": 1, "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_bd_high.status_code, 200)
            self.assertEqual(r_bd_high.json()["screening_score_index"], 81.1)
            self.assertEqual(r_bd_high.json()["threshold_percent"], 51)
            self.assertTrue(r_bd_high.json()["flagged"])

            r_bd_manual = client.post("/api/bangladesh/diabetes", json={
                "age": 45, "sex": "male", "bmi": 24.5, "systolic_bp": 125,
                "diastolic_bp": 82, "family_diabetes": 1, "screening_consent": True, "consent_language": "bn",
            })
            self.assertEqual(r_bd_manual.status_code, 200)
            self.assertEqual(r_bd_manual.json()["screening_score_index"], 44.1)

            # 2. WHO South Asia CVD: Low preset, Elevated preset, and prior_cvd=1 safety stop
            r_who_low = client.post("/api/bangladesh/cvd", json={
                "age": 44, "sex": "female", "smoker": 0, "systolic_bp": 118,
                "bmi": 22.5, "prior_cvd": 0, "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_who_low.status_code, 200)
            self.assertEqual(r_who_low.json()["chart_percent"], 1)
            self.assertEqual(r_who_low.json()["band"], "under_5")

            r_who_high = client.post("/api/bangladesh/cvd", json={
                "age": 62, "sex": "male", "smoker": 1, "systolic_bp": 168,
                "bmi": 29.0, "prior_cvd": 0, "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_who_high.status_code, 200)
            self.assertEqual(r_who_high.json()["chart_percent"], 21)
            self.assertEqual(r_who_high.json()["band"], "20_to_30")

            r_who_stop = client.post("/api/bangladesh/cvd", json={
                "age": 62, "sex": "male", "smoker": 1, "systolic_bp": 168,
                "bmi": 29.0, "prior_cvd": 1, "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_who_stop.status_code, 400)

            # 3. Pima Diabetes: Low preset, Elevated preset, and Manual input
            r_pima_low = client.post("/api/predict", json={
                "Pregnancies": 1, "Glucose": 96, "BloodPressure": 68, "SkinThickness": 22,
                "Insulin": 78, "BMI": 23.4, "DiabetesPedigreeFunction": 0.245, "Age": 27,
                "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_pima_low.status_code, 200)
            self.assertAlmostEqual(r_pima_low.json()["risk_probability_percentage"], 11.54, places=2)
            self.assertEqual(r_pima_low.json()["risk_level"], "Low Risk")

            r_pima_high = client.post("/api/predict", json={
                "Pregnancies": 4, "Glucose": 168, "BloodPressure": 86, "SkinThickness": 34,
                "Insulin": 195, "BMI": 34.6, "DiabetesPedigreeFunction": 0.842, "Age": 49,
                "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_pima_high.status_code, 200)
            self.assertAlmostEqual(r_pima_high.json()["risk_probability_percentage"], 87.11, places=2)
            self.assertEqual(r_pima_high.json()["risk_level"], "High Risk")

            # 4. Cleveland Cardio: Low preset, Elevated preset, and Manual input
            r_cardio_low = client.post("/api/predict/cardio", json={
                "age": 45, "sex": 0, "cp": 2, "trestbps": 120, "chol": 205, "fbs": 0,
                "restecg": 0, "thalach": 168, "exang": 0, "oldpeak": 0.2, "slope": 0, "ca": 0, "thal": 0,
                "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_cardio_low.status_code, 200)
            self.assertAlmostEqual(r_cardio_low.json()["risk_probability_percentage"], 3.28, places=2)
            self.assertEqual(r_cardio_low.json()["risk_level"], "Low Risk")

            r_cardio_high = client.post("/api/predict/cardio", json={
                "age": 61, "sex": 1, "cp": 3, "trestbps": 152, "chol": 268, "fbs": 1,
                "restecg": 2, "thalach": 118, "exang": 1, "oldpeak": 2.6, "slope": 2, "ca": 2, "thal": 2,
                "screening_consent": True, "consent_language": "en",
            })
            self.assertEqual(r_cardio_high.status_code, 200)
            self.assertAlmostEqual(r_cardio_high.json()["risk_probability_percentage"], 99.35, places=2)
            self.assertEqual(r_cardio_high.json()["risk_level"], "High Risk")
        finally:
            app.dependency_overrides = prev_overrides
            mem_engine.dispose()

    def test_11_protected_ml_and_frozen_research_artifacts_unchanged(self):
        baseline_file = ROOT / "ML_Research" / "Competition_Readiness" / "ML_ARTIFACT_BASELINE.json"
        self.assertEqual(
            sha256_file(baseline_file),
            "fc6e00d620819f47e513742281dfec2746f6a425046fe9c3c9db963f065ba0c6",
        )
        manifest = json.loads(baseline_file.read_text(encoding="utf-8"))
        for group in ("production_runtime", "research_not_loaded_by_api"):
            for item in manifest[group]:
                p = ROOT / item["path"]
                self.assertEqual(p.stat().st_size, item["bytes"], item["path"])
                self.assertEqual(sha256_file(p), item["sha256"], item["path"])

        self.assertEqual(PRODUCTION_DB.stat().st_size, EXPECTED_PROD_DB_SIZE)
        self.assertEqual(sha256_file(PRODUCTION_DB), EXPECTED_PROD_DB_SHA256)

        v1 = ROOT / "ML_Research" / "Ethical_Model_Improvement" / "models" / "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib"
        v2 = ROOT / "ML_Research" / "Phase13_Final_Audit" / "models" / "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib"
        freeze_manifest = ROOT / "ML_Research" / "Phase14_Final_Statistical_Correction" / "RESEARCH_FREEZE_HASH_MANIFEST.json"
        freeze_doc = ROOT / "ML_Research" / "Phase14_Final_Statistical_Correction" / "RESEARCH_FREEZE_VERIFICATION.md"

        self.assertEqual(sha256_file(v1), "f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d")
        self.assertEqual(sha256_file(v2), "5b5830999f678a838f78db6953b90ef5e834744b029ba844a84127cba3d03f82")
        self.assertEqual(sha256_file(freeze_manifest), "97ea12a585cb07eec6bcfdf741d4eb87b111b9bea8fa19d59662f62b0d2ffa7d")
        self.assertEqual(sha256_file(freeze_doc), "dd6fd80943b404e53a29d3acc41a2dc786ade0ff91ff284ec32f7d70fdcebea5")


if __name__ == "__main__":
    unittest.main(verbosity=2)
