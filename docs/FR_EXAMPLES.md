# Functional Requirement Demos

**Updated:** 29 Dec 2026. Expected results come from reading the code; rehearse them before presenting.

Start from the project root: `uvicorn backend.main:app --reload`, open `http://localhost:8000`. Do not use `localhost`, `127.`, `10.`, `192.168.` or `::1` inside pasted code (403). Scans are limited to 5 per minute.

## FR-01: Submit code
```python
def add(a, b):
    """Add two numbers."""
    return a + b
```
Full review → score and grade appear. Empty input shows "Paste some code before starting a review." Fewer than 10 characters is rejected by the server ("Scan failed" or an unformatted message).

## FR-10: Security detection
```python
password = "mysecretpassword123"

def run(user_input):
    return eval(user_input)

def find(db, user_id):
    return db.query("SELECT * FROM users WHERE id = '" + user_id + "'")
```
Security review → expect hardcoded secret (Critical), eval (Critical), SQL injection (High). Lower findings are hidden while these exist.

To show a Medium finding, scan separately:
```python
def fetch(client):
    return client.get("http://api.example.com/data")
```
→ Non-HTTPS URL (Medium).

## FR-20: Merge and sort
Scan the first FR-10 sample with Quick, then Full. Findings are ordered by severity, then line. Deduplication applies only to identical category, line and title, so a regex rule and Bandit can both report one line.

## FR-40: Storage without code
After a scan, open `codereview.db` in a SQLite browser. `scan_sessions` has a `code_hash` and `code_length`, and no code column.

## FR-50: Issue status (use the API)
The UI dropdown does not work yet. Copy an item `id` from `review_items`, and the session's `client_id` from `scan_sessions`:
```bash
curl -X PATCH http://localhost:8000/issue/<item_id> \
  -H "Content-Type: application/json" \
  -H "X-Client-ID: <client_id>" \
  -d '{"status":"acknowledged"}'
```
Expect `{"status":"updated"}`; refresh the table to confirm.

## Also safe to show
PDF download, and the 429 response on the sixth scan in a minute. Skip AI explanations, dependency CVEs and the history page until fixed (history data: `GET /history` with the header).