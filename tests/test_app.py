import tempfile
import unittest
from pathlib import Path

import app as expense_app


class ExpenseFlowTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.original_data_file = expense_app.DATA_FILE
        expense_app.DATA_FILE = Path(self.temp_dir.name) / "expenses.json"
        expense_app.app.config.update(TESTING=True)
        self.client = expense_app.app.test_client()

    def tearDown(self):
        expense_app.DATA_FILE = self.original_data_file
        self.temp_dir.cleanup()

    def test_dashboard_loads(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"ExpenseFlow", response.data)

    def test_starting_balance_and_income_expense_calculation(self):
        response = self.client.post("/api/starting-balance", json={"amount": 100000})
        self.assertEqual(response.status_code, 200)

        response = self.client.post("/api/transactions", json={
            "title": "Pay", "amount": 50000, "type": "income",
            "category": "Salary", "date": "2026-12-18"
        })
        self.assertEqual(response.status_code, 201)

        response = self.client.post("/api/transactions", json={
            "title": "Lunch", "amount": 10000, "type": "expense",
            "category": "Food", "date": "2026-12-18"
        })
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.get_json()["balance"], 140000)

    def test_zero_amount_is_rejected(self):
        response = self.client.post("/api/transactions", json={
            "title": "Invalid", "amount": 0, "type": "expense"
        })
        self.assertEqual(response.status_code, 400)
        self.assertEqual(len(self.client.get("/api/data").get_json()["transactions"]), 0)

    def test_delete_transaction(self):
        response = self.client.post("/api/transactions", json={
            "title": "Pay", "amount": 20000, "type": "income"
        })
        transaction_id = response.get_json()["transaction"]["id"]
        response = self.client.delete(f"/api/transactions/{transaction_id}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(self.client.get("/api/data").get_json()["transactions"]), 0)


if __name__ == "__main__":
    unittest.main()
