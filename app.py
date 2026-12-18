from flask import Flask, render_template, request, jsonify
from pathlib import Path
from datetime import date
import json
import uuid

app = Flask(__name__)
DATA_FILE = Path(__file__).with_name("expenses.json")


def load_data():
    if not DATA_FILE.exists():
        return {"starting_balance": 0, "transactions": []}
    try:
        data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError("Invalid data format")
        data.setdefault("starting_balance", 0)
        data.setdefault("transactions", [])
        return data
    except (json.JSONDecodeError, OSError, ValueError):
        return {"starting_balance": 0, "transactions": []}


def save_data(data):
    DATA_FILE.write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )


def current_balance(data):
    balance = float(data.get("starting_balance", 0))
    for item in data.get("transactions", []):
        amount = float(item.get("amount", 0))
        if item.get("type") == "income":
            balance += amount
        else:
            balance -= amount
    return round(balance, 2)


@app.route("/")
def index():
    return render_template("index.html")


@app.get("/api/data")
def get_data():
    data = load_data()
    return jsonify({
        "starting_balance": data["starting_balance"],
        "transactions": data["transactions"],
        "balance": current_balance(data)
    })


@app.post("/api/starting-balance")
def set_starting_balance():
    payload = request.get_json(silent=True) or {}
    try:
        amount = float(payload.get("amount", 0))
        if amount < 0:
            raise ValueError()
    except (TypeError, ValueError):
        return jsonify({"error": "Enter a valid non-negative starting balance."}), 400

    data = load_data()
    data["starting_balance"] = round(amount, 2)
    save_data(data)
    return jsonify({"starting_balance": data["starting_balance"], "balance": current_balance(data)})


@app.post("/api/transactions")
def add_transaction():
    payload = request.get_json(silent=True) or {}
    kind = payload.get("type")
    title = str(payload.get("title", "")).strip()
    category = str(payload.get("category", "Other")).strip() or "Other"
    tx_date = str(payload.get("date", date.today().isoformat())).strip()

    try:
        amount = float(payload.get("amount", 0))
        if amount <= 0:
            raise ValueError()
    except (TypeError, ValueError):
        return jsonify({"error": "Amount must be greater than zero."}), 400

    if kind not in ("income", "expense"):
        return jsonify({"error": "Choose income or expense."}), 400
    if not title:
        return jsonify({"error": "Please enter a description."}), 400

    item = {
        "id": str(uuid.uuid4()),
        "title": title,
        "type": kind,
        "category": category,
        "amount": round(amount, 2),
        "date": tx_date
    }

    data = load_data()
    data["transactions"].append(item)
    save_data(data)
    return jsonify({"transaction": item, "balance": current_balance(data)}), 201


@app.delete("/api/transactions/<transaction_id>")
def delete_transaction(transaction_id):
    data = load_data()
    old_count = len(data["transactions"])
    data["transactions"] = [
        item for item in data["transactions"]
        if str(item.get("id")) != transaction_id
    ]
    if len(data["transactions"]) == old_count:
        return jsonify({"error": "Transaction not found."}), 404
    save_data(data)
    return jsonify({"balance": current_balance(data)})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
