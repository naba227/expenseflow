# User Scenarios — ExpenseFlow

## Scenario 1: Record income and an expense (normal case)
**Actor:** Personal user.

**Precondition:** ExpenseFlow is running in a browser.

1. The user opens the dashboard.
2. The user sets a starting balance (for example, ₩100,000).
3. The user selects Income, enters a description, amount, category, and date, then submits.
4. The application validates the amount, type, and description.
5. Flask creates a transaction ID, appends the transaction to `expenses.json`, and returns the updated balance.
6. The user repeats the process for an expense.
7. The dashboard refreshes the totals, current balance, transaction list, and chart.

**Expected outcome:** The balance is starting balance + income − expenses. Both transactions appear in the history.

## Scenario 2: Submit invalid transaction (exception case)
**Actor:** Personal user.

**Precondition:** ExpenseFlow is running.

1. The user submits a transaction with an amount of zero, a negative amount, a missing description, or an unsupported transaction type.
2. The Flask route validates the payload.
3. If the amount or type is invalid, the server returns HTTP 400 and an error message. An empty description is rejected with HTTP 400.
4. The frontend displays the error message and does not refresh the list as a successful addition.

**Expected outcome:** Invalid input is rejected and no new transaction is saved.

## Known limitations relevant to scenarios
- Data is stored in a JSON file, not a relational database.
- Concurrent requests are not protected by a file lock; simultaneous read-modify-write operations may overwrite one another.
- JSON writes are not wrapped in database transactions and there is no rollback mechanism.
- The current implementation does not validate date format or restrict category values on the server.
