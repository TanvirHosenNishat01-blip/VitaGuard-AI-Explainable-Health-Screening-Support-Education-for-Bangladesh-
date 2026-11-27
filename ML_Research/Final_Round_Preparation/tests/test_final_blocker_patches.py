import hashlib
import json
import os
import re
import socket
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"
LAUNCHER = ROOT / "start-demo-presentation.bat"
ADMIN_JSX = FRONTEND / "src" / "pages" / "AdminDashboard.jsx"
PRODUCTION_DB = (BACKEND / "vitaguard.db").resolve()

EXPECTED_PRE_PATCH_PROD_DB_SIZE = 364544
EXPECTED_PRE_PATCH_PROD_DB_SHA256 = "172efed49766017dd600f291858f9f2bef9995d3fd34464729123813d14d6f06"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


class TestFinalBlockerPatches(unittest.TestCase):
    def test_01_launcher_parenthesis_safe_and_isolated_endpoints(self):
        self.assertIn("(", str(ROOT), "Workspace path must contain parentheses to verify BLOCKER-01")
        content = LAUNCHER.read_text(encoding="utf-8")

        # Ensure zero parenthesized `if ... (` batch blocks exist in start-demo-presentation.bat
        for idx, line in enumerate(content.splitlines(), 1):
            stripped = line.strip()
            self.assertIsNone(
                re.match(r"^if\b.*\($", stripped, flags=re.IGNORECASE),
                f"Parenthesized if-block found on line {idx}: {line}",
            )

        self.assertIn("presentation/vitaguard_presentation.db", content)
        self.assertIn("VITAGUARD_APPLY_PHASE2_SCHEMA=1", content)
        self.assertIn("CORS_ORIGINS=http://127.0.0.1:5175,http://localhost:5175", content)
        self.assertIn("VITE_API_BASE_URL=http://127.0.0.1:8015", content)
        self.assertIn("--host 127.0.0.1 --port 8015", content)
        self.assertIn("--host 127.0.0.1 --port 5175 --strictPort", content)
        self.assertNotIn("vitaguard.db", content.replace("vitaguard_presentation.db", "").replace("prod = (Path.cwd() / 'vitaguard.db')", ""))

    def test_02_occupied_port_detection_across_all_four_ports_without_killing(self):
        # Bind temporary dummy listeners on 8015 and 5175 (if currently free) so we verify detection on 8015 & 5175 as well as any live 8000/5173
        temp_DummySockets = []
        bound_test_ports = []
        try:
            for p in (8015, 5175):
                s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                try:
                    s.bind(("127.0.0.1", p))
                    s.listen(5)
                    temp_DummySockets.append(s)
                    bound_test_ports.append(p)
                except OSError:
                    s.close()

            env = os.environ.copy()
            env["VITAGUARD_NO_PAUSE"] = "1"
            proc = subprocess.run(
                ["cmd", "/c", str(LAUNCHER)],
                cwd=str(ROOT),
                env=env,
                capture_output=True,
                text=True,
            )
            combined = (proc.stdout or "") + "\n" + (proc.stderr or "")
            self.assertNotIn("was unexpected at this time", combined)
            self.assertEqual(proc.returncode, 1)
            self.assertIn("[ABORTED] Conflicting process detected", combined)
            for p in bound_test_ports:
                self.assertIn(f"Port {p}", combined)

            # Verify dummy listeners (and any pre-existing 8000/5173 listeners) were NOT terminated
            for p in bound_test_ports:
                with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
                    probe.settimeout(0.25)
                    self.assertEqual(probe.connect_ex(("127.0.0.1", p)), 0, f"Port {p} listener must remain alive")
        finally:
            for s in temp_DummySockets:
                s.close()

    def test_03_admin_dashboard_neutral_loading_placeholder(self):
        src = ADMIN_JSX.read_text(encoding="utf-8")
        self.assertNotIn("Tanvir Hosen Nishat", src)
        self.assertNotIn("Tanvir", src)
        self.assertIn("admin_name: 'Administrator'", src)
        self.assertIn("admin_name: data.admin_name || 'Administrator'", src)

    def test_04_production_db_and_protected_artifacts_unchanged(self):
        self.assertEqual(PRODUCTION_DB.stat().st_size, EXPECTED_PRE_PATCH_PROD_DB_SIZE)
        self.assertEqual(sha256_file(PRODUCTION_DB), EXPECTED_PRE_PATCH_PROD_DB_SHA256)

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

        v1 = ROOT / "ML_Research" / "Ethical_Model_Improvement" / "models" / "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib"
        v2 = ROOT / "ML_Research" / "Phase13_Final_Audit" / "models" / "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib"
        fm = ROOT / "ML_Research" / "Phase14_Final_Statistical_Correction" / "RESEARCH_FREEZE_HASH_MANIFEST.json"
        fd = ROOT / "ML_Research" / "Phase14_Final_Statistical_Correction" / "RESEARCH_FREEZE_VERIFICATION.md"
        self.assertEqual(sha256_file(v1), "f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d")
        self.assertEqual(sha256_file(v2), "5b5830999f678a838f78db6953b90ef5e834744b029ba844a84127cba3d03f82")
        self.assertEqual(sha256_file(fm), "97ea12a585cb07eec6bcfdf741d4eb87b111b9bea8fa19d59662f62b0d2ffa7d")
        self.assertEqual(sha256_file(fd), "dd6fd80943b404e53a29d3acc41a2dc786ade0ff91ff284ec32f7d70fdcebea5")


if __name__ == "__main__":
    unittest.main(verbosity=2)
