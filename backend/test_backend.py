from main import app
from fastapi.testclient import TestClient
import json

client = TestClient(app)

def test_smart_recommend():
    response = client.post("/api/smart-recommend", json={"query": "flood in kerala"})
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_preview():
    response = client.get("/api/preview/ds-001")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

if __name__ == "__main__":
    try:
        test_smart_recommend()
        print("\n" + "="*50 + "\n")
        test_preview()
    except Exception as e:
        print(f"Error during testing: {e}")
