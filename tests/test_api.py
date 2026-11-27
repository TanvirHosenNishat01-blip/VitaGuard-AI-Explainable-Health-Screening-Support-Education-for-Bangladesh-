import os

import httpx

# Base URL for the FastAPI server
BASE_URL = os.environ.get("VITAGUARD_TEST_BASE_URL", "http://127.0.0.1:8000")

print("--- Starting Backend API Tests ---\n")

response = httpx.get(f"{BASE_URL}/", timeout=10)
response.raise_for_status()

response = httpx.post(f"{BASE_URL}/api/predict/cardio", json={"age": 45}, timeout=10)
assert response.status_code == 410 and response.json()["detail"]["code"] == "CLEVELAND_SYNTHETIC_ONLY"
response = httpx.post(f"{BASE_URL}/api/research/cleveland/demo", json={"profile_id": "example_b"}, timeout=10)
response.raise_for_status()
assert response.json()["saved"] is False and response.json()["research_only"] is True

# Historical Pima research accepts only server-defined synthetic profiles.
response = httpx.post(
    f"{BASE_URL}/api/research/pima/demo", json={"profile_id": "example_a"}, timeout=10,
)
response.raise_for_status()
demo = response.json()
assert demo["research_only"] is True and demo["saved"] is False
print(f"Pima synthetic profile {demo['profile_id']} returned a research-only result.")
