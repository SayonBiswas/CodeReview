# Functional Requirements Interactive Examples

This document provides step-by-step instructions to demonstrate 5 key functional requirements by running them in the web application.

---

## FR-01: Code Input via POST /scan

**Requirement:** System shall accept code, language, review type, and optional requirements text via `POST /scan`.

### How to Demonstrate in Webpage:

1. **Open the application** in your browser (typically `http://localhost:8000`)

2. **Enter the following code** in the code editor:
```python
def get_user(user_id):
    query = f"SELECT * FROM users WHERE id = {user_id}"
    return database.execute(query).fetchone()
```

3. **Select these options:**
   - Language: `Python`
   - Review depth: `Full review`

4. **Click "Review code"** button

5. **What you'll see:**
   - The page loads to the review results
   - A session ID is generated
   - Score and grade are calculated
   - Findings are displayed

6. **Try invalid inputs to show validation:**
   - Enter less than 10 characters → Error: "Paste some code before starting a review"
   - Enter only whitespace → Error: "Paste some code before starting a review"
   - Select Python but paste JavaScript code → The system will still analyze it (shows it accepts the input)

**Key Points to Explain:**
- The system validates code length (10-50,000 characters)
- It accepts 3 languages: Python, JavaScript, HTML
- It accepts 3 review types: Quick, Full, Security
- Optional requirements.txt can be added
- Returns a structured response with session_id, score, grade, and findings

---

## FR-10: Security Reviewer Detection

**Requirement:** Security reviewer shall detect hardcoded secrets, SQL injection patterns, eval/exec usage, hardcoded IPs, and non-HTTPS requests.

### How to Demonstrate in Webpage:

1. **Open the application** in your browser

2. **Enter the following code** (contains multiple security issues):
```python
import os

api_key = "sk-1234567890abcdef1234567890abcdef"
password = "mysecretpassword123"

def process_input(user_input):
    # Dangerous: eval executes arbitrary code
    result = eval(user_input)
    return result

def get_user(user_id):
    # SQL injection vulnerability
    query = f"SELECT * FROM users WHERE id = {user_id}"
    return database.execute(query)

def connect_to_db():
    # Hardcoded localhost URL
    connection = connect("http://localhost:5432/db")
    return connection

def fetch_data():
    # Non-HTTPS call
    response = requests.get("http://api.example.com/data")
    return response.json()
```

3. **Select options:**
   - Language: `Python`
   - Review depth: `Full review` (includes security reviewer)

4. **Click "Review code"**

5. **What you'll see in the findings:**
   - **Critical:** "Hardcoded secret detected" (line 3) - API key detected
   - **Critical:** "Hardcoded secret detected" (line 4) - Password detected
   - **Critical:** "Use of eval() or exec()" (line 7) - Dynamic code execution
   - **High:** "Potential SQL injection" (line 13) - String concatenation in SQL
   - **Medium:** "Hardcoded private IP or localhost URL" (line 19) - localhost hardcoded
   - **Medium:** "Non-HTTPS URL detected" (line 24) - HTTP instead of HTTPS

6. **Try with "Security" review type:**
   - Select `Security` instead of `Full review`
   - Run the scan again
   - You'll see only security-related findings (no quality/bug/practice issues)

**Key Points to Explain:**
- The security reviewer uses regex patterns to detect common vulnerabilities
- For Python code, it also runs the Bandit static analysis tool
- Each finding includes severity (Critical/High/Medium/Low), line number, and fix suggestion
- Different review types run different combinations of reviewers

---

## FR-20: Findings Merging and De-duplication

**Requirement:** Findings from all reviewers shall be merged and de-duplicated by (category, line_no, title).

### How to Demonstrate in Webpage:

1. **Open the application** in your browser

2. **Enter the following code** (has issues that multiple reviewers might detect):
```python
def process_data(data):
    # This might be flagged by both Security and Bug reviewers
    eval(data)
    return data

# TODO: Fix this later
def get_config():
    password = "admin123"
    return password
```

3. **Select options:**
   - Language: `Python`
   - Review depth: `Full review` (runs all reviewers: Security, Quality, Bug, Practices)

4. **Click "Review code"**

5. **What you'll see:**
   - The findings are sorted by severity (Critical first, then High, Medium, Low)
   - Within each severity, they're sorted by line number
   - You won't see duplicate findings even if multiple reviewers detect the same issue

6. **Try with different review types to show merging:**
   - First run with `Quick scan` (only Security + Bug reviewers)
   - Note the findings you see
   - Then run with `Full review` (Security + Quality + Bug + Practices)
   - You'll see more findings, but no duplicates - they're merged

7. **Check the summary counts:**
   - Look at the summary section showing counts per severity
   - This shows the merged/total count after deduplication

**Key Points to Explain:**
- Multiple reviewers (Security, Quality, Bug, Practices, Dependency) analyze the code simultaneously
- The aggregator combines all findings from all reviewers
- Duplicates are removed using a unique key: (category, line_no, title)
- Findings are sorted by severity (Critical → High → Medium → Low) then by line number
- The summary counts reflect the merged, deduplicated results

---

## FR-40: Session Storage

**Requirement:** System shall store per session: id (UUID), created_at, language, review_type, overall_score, grade, code_length, code_hash (SHA-256), and client_id.

### How to Demonstrate in Webpage:

1. **Open the application** in your browser

2. **Run a code review:**
   - Enter any Python code
   - Select `Full review`
   - Click "Review code"

3. **Observe the session data displayed:**
   - Look at the summary section showing:
     - Code score (e.g., "72")
     - Grade (e.g., "B")
     - Issues found (e.g., "5")
   - These values are retrieved from the stored session

4. **Check the session persistence:**
   - Click "Download PDF report" button
   - The PDF is generated using the stored session data
   - This proves the session was successfully stored in the database

5. **Demonstrate the session ID:**
   - Note the session ID is stored in the browser's sessionStorage
   - Open browser DevTools → Application → Session Storage
   - You'll see `currentSession` with the session ID and all findings

6. **Verify privacy (code not stored):**
   - The actual code is NOT stored in the database
   - Only a SHA-256 hash of the code is stored
   - This protects user privacy while allowing duplicate detection

7. **To verify database storage (optional):**
   - Open the database file: `codereview.db`
   - You can use a SQLite browser to view the `scan_sessions` table
   - You'll see columns: id, created_at, language, review_type, overall_score, grade, code_length, code_hash, client_id
   - You'll notice there's NO column for the actual code

**Key Points to Explain:**
- Each scan creates a session with a unique UUID
- Session stores: id, timestamp, language, review type, score, grade, code length, code hash, client ID
- The actual code is NOT stored - only its SHA-256 hash for privacy
- Sessions are linked to anonymous users via client_id (stored in browser localStorage)
- Session data is retrieved for PDF generation and history tracking

---

## FR-50: Issue Status Management

**Requirement:** Issue statuses: open, acknowledged, in_progress, resolved, ignored.

### How to Demonstrate in Webpage:

1. **Open the application** and run a code review with code that has issues:
```python
def process_data(data):
    eval(data)
    return data

password = "admin123"
```

2. **Select options:**
   - Language: `Python`
   - Review depth: `Full review`
   - Click "Review code"

3. **Observe the findings section:**
   - Each finding has a status dropdown menu
   - Default status is "Open" for all findings

4. **Change issue statuses:**
   - For the first finding (e.g., "Use of eval()"), change status to `Acknowledged`
   - For the second finding (e.g., "Hardcoded secret"), change status to `In Progress`
   - For a third finding, change status to `Resolved`
   - Try changing one to `Ignored`

5. **Verify the status updates:**
   - The dropdown should reflect the new status immediately
   - The change is persisted to the database via PATCH request
   - If you refresh the page and come back to the session, the statuses remain

6. **Demonstrate the status workflow:**
   - Show that you can track progress through the lifecycle:
     - Open → Acknowledged → In Progress → Resolved
     - Or directly from any status to Ignored
     - Or from Ignored back to Open

7. **To verify database persistence (optional):**
   - Check the database `review_items` table
   - You'll see the `status` column has been updated for each item

**Key Points to Explain:**
- 5 status states: open, acknowledged, in_progress, resolved, ignored
- Status changes are persisted to the database
- Only the session owner can update issue statuses
- Status updates use PATCH HTTP method
- Users can track their progress fixing issues over time

---

## Summary

These 5 functional requirements demonstrate the core workflow of the CodeReview AI system. You can demonstrate all of them by running the web application:

1. **FR-01 (Code Input)** - Show input validation by testing valid and invalid code submissions
2. **FR-10 (Security Detection)** - Run code with security issues to show the security reviewer in action
3. **FR-20 (Findings Merging)** - Compare Quick vs Full review to show how findings are merged and deduplicated
4. **FR-40 (Session Storage)** - Show that session data persists and can be retrieved for PDF generation
5. **FR-50 (Status Management)** - Change issue statuses to demonstrate the tracking workflow

### Quick Demo Script for Lab Teacher:

1. **Start with FR-01:** Show the input form, try invalid inputs (empty, short code), then valid code
2. **Move to FR-10:** Use the security code example to show multiple security findings
3. **Demonstrate FR-20:** Switch between review types to show how findings merge
4. **Show FR-40:** Click "Download PDF" to prove session storage works
5. **End with FR-50:** Change a few issue statuses to show the tracking feature

### Before Your Demo:
- Make sure the backend is running: `cd backend && python main.py` or `uvicorn main:app`
- Make sure the frontend is accessible at `http://localhost:8000`
- Have the sample code snippets ready to copy-paste
- Optionally, have a SQLite browser ready to show the database tables
