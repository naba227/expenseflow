# ExpenseFlow — Personal Expense Tracker

ExpenseFlow is a small personal-finance web application for recording income and expenses, maintaining a starting balance, and viewing the resulting balance. It provides transaction categories, dates, a transaction history, and an income-versus-expense chart.

## Student information
- **Student name:** Ganzorig Naranbayar
- **Student ID:** 202617128
- **University:** Konkuk University
- **Department:** Computer Software

## Features
- Add income and expense transactions.
- Set or update the starting balance.
- Automatically calculate the current balance.
- View total income, total expenses, and all transactions.
- Visualize income and expenses with a Chart.js bar chart.
- Delete an existing transaction.
- Validate invalid amounts, transaction types, and empty descriptions.

## Runtime environment
- Python 3.x (tested with the Python version installed in the development environment; see `python --version`).
- Flask 3.x.
- HTML, CSS, and JavaScript.
- Chart.js loaded from jsDelivr CDN.
- JSON file storage (`expenses.json`), created automatically beside `app.py`.
- No PostgreSQL or relational database is used.

## Requirements
The only Python package required is Flask. Chart.js is loaded by the browser from a CDN, so an internet connection is needed for the chart.

## Run locally

### Windows PowerShell
```powershell
cd ExpenseTracker-Flask
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m flask --app app run
```

### macOS / Linux
```bash
cd ExpenseTracker-Flask
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m flask --app app run
```

Open http://127.0.0.1:5000 in a browser. The app creates `expenses.json` automatically when data is saved.

## Run on the university server
1. Upload the `ExpenseTracker-Flask` folder to your account.
2. Connect to the server using the SSH host and port provided by the instructor.
3. Change to the project directory.
4. Run:
```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m flask --app app run --host 0.0.0.0 --port YOUR_ASSIGNED_PORT
```
Replace `YOUR_ASSIGNED_PORT` with the port assigned to you. Keep the process running while demonstrating the site. Do not enable Flask debug mode on a shared server.

## Run automated tests
After installing the requirements, run:
```bash
python -m unittest discover -s tests -v
```
The tests use a temporary JSON file and do not modify your real `expenses.json`.

## Demo situations

### 1. Normal run and result verification
1. Open the site.
2. Click **Edit** beside Starting balance and enter `100000`.
3. Add an income transaction: description `Part-time pay`, amount `50000`, category `Salary`, and today's date.
4. Add an expense transaction: description `Lunch`, amount `10000`, category `Food`, and today's date.
5. Confirm that total income is ₩50,000, total expenses are ₩10,000, and the balance is ₩140,000.
6. Confirm that both transactions appear in the history and the chart updates.

### 2. Invalid input
1. Try submitting a transaction with an empty description or an amount of `0`.
2. The browser's required/minimum input validation may stop the submission.
3. To verify server-side validation, send a POST request with invalid data, for example:
```bash
curl -i -X POST http://127.0.0.1:5000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{"title":"Invalid test","amount":0,"type":"expense"}'
```
Expected response: HTTP `400` with an error message. No transaction should be added.

### 3. Interruption and rollback
This project uses JSON file writes, not database transactions. It does not implement SQL `BEGIN`, `COMMIT`, or `ROLLBACK`. Therefore, a database rollback demonstration is not applicable. Do not claim that the current version supports transactional rollback. A future version could write to a temporary file and atomically replace the data file, or use SQLite/PostgreSQL transactions.

### 4. Concurrent requests
The current JSON read-modify-write logic does not implement file locking or concurrency control. Concurrent writes can overwrite one another. A safe demonstration should not claim that lost updates are prevented. This is a known limitation and a possible improvement; use a database with transactions and appropriate locking if concurrency guarantees are required.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/data` | Return starting balance, transactions, and calculated balance |
| POST | `/api/starting-balance` | Set the starting balance |
| POST | `/api/transactions` | Add an income or expense |
| DELETE | `/api/transactions/<transaction_id>` | Delete a transaction |

## Project structure
```text
ExpenseTracker-Flask/
├── app.py
├── requirements.txt
├── expenses.json       # created at runtime; do not commit personal data
├── templates/
│   └── index.html
├── static/
│   ├── app.js
│   └── style.css
├── docs/
└── slides/
```

## Repository
https://github.com/naba227/expenseflow

## Demo video
Add your Unlisted YouTube or shareable Google Drive link here before submitting:
[https://youtu.be/9Eox_9tP4zg](https://youtu.be/9Eox_9tP4zg)

## Repository
Add your GitHub repository URL here after creating it:
`[ADD GITHUB REPOSITORY URL]`

## Limitations
- Data is stored in one local JSON file; there are no user accounts or database.
- No file-level locking is implemented for simultaneous writes.
- The app has no database transaction rollback.
- Chart.js is loaded from a CDN.
- The application is intended as a small personal tracker, not a production financial service.
