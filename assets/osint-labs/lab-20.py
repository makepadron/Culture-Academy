import json, hashlib, csv, io
from pathlib import Path
fixture = {"module": 20, "topic": "Мониторинг утечек без работы с украденными данными", "records": [{"id":"A-01","status":"verified","source":"training-fixture"},{"id":"A-02","status":"needs-review","source":"training-fixture"},{"id":"A-03","status":"verified","source":"training-fixture"}]}
raw=json.dumps(fixture,ensure_ascii=False,sort_keys=True).encode()
print("Culture Academy | OSINT Lab 20")
print("Dataset: synthetic training fixture (no personal data, no network requests)")
print("Topic:", fixture["topic"])
print("Records:", len(fixture["records"]))
print("Verified:", sum(r["status"]=="verified" for r in fixture["records"]))
print("Needs review:", sum(r["status"]=="needs-review" for r in fixture["records"]))
print("SHA-256:", hashlib.sha256(raw).hexdigest())
print("Result: PASS — local fixture processed")
