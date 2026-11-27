"""Read-only digest verification for explicitly selected database snapshots."""
import argparse
import ast
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CURRENT = ROOT / "ML_Research/Advanced_Validation_Reliability/protected.json"
ARCHIVE = ROOT / "ML_Research/Final_Round_Preparation/tests/test_p0_presentation_readiness.py"


def expected_hash(baseline):
    if baseline == "current":
        return json.loads(CURRENT.read_text(encoding="utf-8"))["backend/vitaguard.db"]
    for node in ast.parse(ARCHIVE.read_text(encoding="utf-8")).body:
        if isinstance(node, ast.Assign) and any(
            isinstance(target, ast.Name) and target.id == "EXPECTED_PROD_DB_SHA256"
            for target in node.targets
        ):
            return ast.literal_eval(node.value)
    raise ValueError("Archived test contains no database digest")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", choices=("current", "historical"))
    parser.add_argument("snapshot", type=Path, help="Existing file to hash without opening SQLite")
    args = parser.parse_args()
    if args.baseline == "historical" and args.snapshot.resolve() == (ROOT / "backend/vitaguard.db").resolve():
        parser.error("Select the archived snapshot file for the historical comparison")
    expected = expected_hash(args.baseline)
    with args.snapshot.open("rb") as stream:
        actual = hashlib.file_digest(stream, "sha256").hexdigest()
    matched = actual == expected
    print(json.dumps({"baseline": args.baseline, "status": "PASS" if matched else "FAIL",
                      "expected": expected, "observed": actual}))
    return 0 if matched else 1


if __name__ == "__main__":
    raise SystemExit(main())
