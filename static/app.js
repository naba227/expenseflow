const $ = (id) => document.getElementById(id);
let selectedType = "expense";
let chart;

const categories = {
  expense: ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Education", "Health", "Other"],
  income: ["Salary", "Allowance", "Gift", "Freelance", "Other"]
};

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "KRW", maximumFractionDigits: 0 }).format(Number(value || 0));
}
function setCategories() {
  $("category").innerHTML = categories[selectedType].map(c => `<option>${c}</option>`).join("");
}
function setType(type) {
  selectedType = type;
  document.querySelectorAll(".type-btn").forEach(btn => btn.classList.toggle("selected", btn.dataset.type === type));
  setCategories();
}
document.querySelectorAll(".type-btn").forEach(btn => btn.addEventListener("click", () => setType(btn.dataset.type)));

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong.");
  return result;
}

function drawChart(transactions) {
  const income = transactions.filter(t => t.type === "income").reduce((s,t) => s + Number(t.amount), 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s,t) => s + Number(t.amount), 0);
  const ctx = $("overviewChart").getContext("2d");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["All transactions"],
      datasets: [
        { label: "Income", data: [income], backgroundColor: "#43d6a0", borderRadius: 7, maxBarThickness: 55 },
        { label: "Expenses", data: [expenses], backgroundColor: "#ff7185", borderRadius: 7, maxBarThickness: 55 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${money(c.raw)}` } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: "#8e9bb4" } },
        y: { beginAtZero: true, grid: { color: "#26334b" }, ticks: { color: "#8e9bb4", callback: v => money(v) } }
      }
    }
  });
}

function renderRows(transactions) {
  const rows = $("transactionRows");
  $("transactionCount").textContent = `${transactions.length} record${transactions.length === 1 ? "" : "s"}`;
  if (!transactions.length) {
    rows.innerHTML = '<tr><td colspan="5" class="empty-state">No transactions yet. Add your first one above.</td></tr>';
    return;
  }
  const sorted = [...transactions].sort((a,b) => String(b.date).localeCompare(String(a.date)));
  rows.innerHTML = sorted.map(t => `
    <tr>
      <td><div class="description-cell"><span class="transaction-icon">${t.type === "income" ? "↙" : "↗"}</span>${escapeHtml(t.title)}</div></td>
      <td>${escapeHtml(t.category || "Other")}</td>
      <td>${escapeHtml(t.date || "")}</td>
      <td class="${t.type === "income" ? "amount-income" : "amount-expense"}">${t.type === "income" ? "+" : "−"}${money(t.amount)}</td>
      <td><button class="delete-btn" title="Delete transaction" data-id="${escapeHtml(t.id)}">×</button></td>
    </tr>`).join("");
  rows.querySelectorAll(".delete-btn").forEach(btn => btn.addEventListener("click", async () => {
    if (!confirm("Delete this transaction?")) return;
    try { await api(`/api/transactions/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" }); await refresh(); }
    catch (err) { alert(err.message); }
  }));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}

async function refresh() {
  const data = await api("/api/data");
  const income = data.transactions.filter(t => t.type === "income").reduce((s,t) => s + Number(t.amount), 0);
  const expenses = data.transactions.filter(t => t.type === "expense").reduce((s,t) => s + Number(t.amount), 0);
  $("balance").textContent = money(data.balance);
  $("incomeTotal").textContent = money(income);
  $("expenseTotal").textContent = money(expenses);
  $("startingBalance").value = data.starting_balance;
  renderRows(data.transactions);
  drawChart(data.transactions);
}

$("transactionDate").value = new Date().toISOString().slice(0,10);
$("todayLabel").textContent = new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date());
setCategories();

$("transactionForm").addEventListener("submit", async event => {
  event.preventDefault();
  $("formMessage").textContent = "";
  const payload = {
    title: $("title").value.trim(),
    amount: $("amount").value,
    category: $("category").value,
    date: $("transactionDate").value,
    type: selectedType
  };
  try {
    await api("/api/transactions", { method: "POST", body: JSON.stringify(payload) });
    $("transactionForm").reset();
    $("transactionDate").value = new Date().toISOString().slice(0,10);
    $("formMessage").textContent = "Transaction added successfully.";
    await refresh();
  } catch (err) { $("formMessage").textContent = err.message; }
});

$("editBalanceBtn").addEventListener("click", () => $("balanceForm").classList.toggle("hidden"));
$("balanceForm").addEventListener("submit", async event => {
  event.preventDefault();
  try {
    await api("/api/starting-balance", { method: "POST", body: JSON.stringify({ amount: $("startingBalance").value }) });
    $("balanceForm").classList.add("hidden");
    await refresh();
  } catch (err) { alert(err.message); }
});

refresh().catch(err => {
  console.error(err);
  alert("Could not load your data. Check that the Flask server is running.");
});
