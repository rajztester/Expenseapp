import { useEffect, useMemo, useState } from "react";
import {
  Wallet, Plus, ArrowDownLeft, TrendingUp, Utensils, Car,
  ShoppingBag, Receipt, HeartPulse, GraduationCap, MoreHorizontal,
  Search, Trash2, X, CalendarDays, ChartNoAxesColumn, IndianRupee
} from "lucide-react";

const CATEGORIES = [
  { name: "Food", icon: Utensils, color: "#f59e0b" },
  { name: "Travel", icon: Car, color: "#3985e8" },
  { name: "Shopping", icon: ShoppingBag, color: "#9b6be8" },
  { name: "Bills", icon: Receipt, color: "#16a085" },
  { name: "Health", icon: HeartPulse, color: "#e36b83" },
  { name: "Education", icon: GraduationCap, color: "#5c78c9" },
  { name: "Other", icon: MoreHorizontal, color: "#8993a4" },
];

const starter = [
  { id: "sample-1", title: "Groceries", amount: 850, category: "Food", date: new Date().toISOString().slice(0,10), note: "Weekly groceries" },
  { id: "sample-2", title: "Metro recharge", amount: 500, category: "Travel", date: new Date().toISOString().slice(0,10), note: "" },
  { id: "sample-3", title: "Coffee", amount: 180, category: "Food", date: new Date().toISOString().slice(0,10), note: "" },
];

const money = (n) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(n || 0);

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("moneymate_transactions_v1");
      return saved ? JSON.parse(saved) : starter;
    } catch { return starter; }
  });
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState(new Date().toISOString().slice(0,7));
  const [form, setForm] = useState({
    title: "", amount: "", category: "Food",
    date: new Date().toISOString().slice(0,10), note: ""
  });

  useEffect(() => {
    localStorage.setItem("moneymate_transactions_v1", JSON.stringify(transactions));
  }, [transactions]);

  const monthTransactions = useMemo(
    () => transactions.filter(t => t.date?.startsWith(month)),
    [transactions, month]
  );
  const total = monthTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
  const today = new Date().toISOString().slice(0,10);
  const todayTotal = transactions.filter(t => t.date === today)
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const visible = monthTransactions.filter(t =>
    (filter === "All" || t.category === filter) &&
    (t.title.toLowerCase().includes(query.toLowerCase()) ||
     t.category.toLowerCase().includes(query.toLowerCase()))
  );
  const categoryTotals = CATEGORIES.map(c => ({
    ...c, total: monthTransactions.filter(t => t.category === c.name)
      .reduce((sum, t) => sum + Number(t.amount), 0)
  })).filter(c => c.total > 0).sort((a,b) => b.total - a.total);
  const maxCategory = Math.max(...categoryTotals.map(c => c.total), 1);

  function addExpense(e) {
    e.preventDefault();
    if (!form.title.trim() || !Number(form.amount) || Number(form.amount) <= 0) return;
    setTransactions(prev => [{
      ...form, id: crypto.randomUUID?.() || String(Date.now()),
      amount: Number(form.amount), title: form.title.trim()
    }, ...prev]);
    setForm({ title: "", amount: "", category: "Food", date: today, note: "" });
    setShowForm(false);
  }

  function deleteExpense(id) {
    if (window.confirm("Delete this expense?")) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  }

  const currentMonthLabel = new Date(`${month}-02T00:00:00`).toLocaleDateString("en-IN", {
    month: "long", year: "numeric"
  });

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Wallet size={21} /></div>
          <div><strong>MoneyMate</strong><span>Your money, made clearer</span></div>
        </div>
        <button className="avatar" aria-label="Profile">M</button>
      </header>

      <main className="content">
        <section className="welcome">
          <div><p className="eyebrow">YOUR FINANCIAL SNAPSHOT</p><h1>Good evening 👋</h1><p className="muted">A little clarity goes a long way.</p></div>
          <button className="primary desktop-add" onClick={() => setShowForm(true)}><Plus size={18}/> Add expense</button>
        </section>

        <section className="summary-grid">
          <article className="balance-card">
            <div className="card-label"><span className="round-icon"><Wallet size={17}/></span> Total spent · {currentMonthLabel}</div>
            <div className="balance-amount">{money(total)}</div>
            <div className="balance-foot"><span><ChartNoAxesColumn size={15}/> Across {monthTransactions.length} transactions</span><span className="soft-pill">This month</span></div>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span className="stat-icon today"><ArrowDownLeft size={18}/></span><span className="muted small">Today</span></div>
            <strong>{money(todayTotal)}</strong><span className="muted small">Spent today</span>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span className="stat-icon average"><TrendingUp size={18}/></span><span className="muted small">Daily average</span></div>
            <strong>{money(monthTransactions.length ? total / Math.max(1, new Date().getDate()) : 0)}</strong><span className="muted small">This month so far</span>
          </article>
        </section>

        <section className="main-grid">
          <div className="panel transactions-panel">
            <div className="panel-heading">
              <div><h2>Recent transactions</h2><p className="muted">Keep an eye on where it goes.</p></div>
              <label className="month-picker"><CalendarDays size={16}/><input aria-label="Select month" type="month" value={month} onChange={e => setMonth(e.target.value)}/></label>
            </div>
            <div className="toolbar">
              <div className="search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search expenses"/></div>
              <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter category">
                <option>All</option>{CATEGORIES.map(c => <option key={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="transaction-list">
              {visible.length === 0 ? <div className="empty"><div className="empty-icon"><Wallet size={23}/></div><strong>No expenses found</strong><span>Try another filter or add your first expense.</span></div> :
                visible.map(t => {
                  const cat = CATEGORIES.find(c => c.name === t.category) || CATEGORIES[6];
                  const Icon = cat.icon;
                  return <div className="transaction" key={t.id}>
                    <div className="transaction-icon" style={{background: `${cat.color}18`, color: cat.color}}><Icon size={19}/></div>
                    <div className="transaction-info"><strong>{t.title}</strong><span>{t.category} · {new Date(`${t.date}T00:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}{t.note ? ` · ${t.note}` : ""}</span></div>
                    <strong className="transaction-amount">−{money(t.amount)}</strong>
                    <button className="delete-btn" title="Delete expense" onClick={() => deleteExpense(t.id)}><Trash2 size={16}/></button>
                  </div>;
                })}
            </div>
          </div>

          <aside className="panel category-panel">
            <div className="panel-heading"><div><h2>Spending breakdown</h2><p className="muted">By category this month</p></div></div>
            {categoryTotals.length === 0 ? <div className="empty compact"><div className="empty-icon"><ChartNoAxesColumn size={22}/></div><span>Your category breakdown will appear here.</span></div> :
              <div className="category-list">{categoryTotals.map(c => {
                const Icon = c.icon;
                return <div className="category-row" key={c.name}>
                  <div className="category-meta"><span className="category-name"><span className="mini-icon" style={{color:c.color}}><Icon size={16}/></span>{c.name}</span><strong>{money(c.total)}</strong></div>
                  <div className="progress"><span style={{width:`${c.total/maxCategory*100}%`,background:c.color}}/></div>
                </div>;
              })}</div>}
            <div className="tip"><span>✦</span><div><strong>Small tip</strong><p>Adding expenses as they happen makes your monthly picture more accurate.</p></div></div>
          </aside>
        </section>
        <p className="privacy-note"><span className="privacy-dot"/> Your expenses are saved locally in this browser on this device.</p>
      </main>

      <button className="mobile-fab" onClick={() => setShowForm(true)} aria-label="Add expense"><Plus size={25}/></button>
      <nav className="bottom-nav"><span className="active"><Wallet size={18}/>Overview</span><span onClick={() => document.querySelector(".transactions-panel")?.scrollIntoView({behavior:"smooth"})}><Receipt size={18}/>Activity</span><span onClick={() => document.querySelector(".category-panel")?.scrollIntoView({behavior:"smooth"})}><ChartNoAxesColumn size={18}/>Insights</span></nav>

      {showForm && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setShowForm(false);}}>
        <form className="expense-modal" onSubmit={addExpense}>
          <div className="modal-heading"><div><p className="eyebrow">NEW TRANSACTION</p><h2>Add an expense</h2></div><button type="button" className="close-btn" onClick={() => setShowForm(false)}><X size={20}/></button></div>
          <label className="field-label">What did you spend on?<input autoFocus required placeholder="e.g. Lunch, groceries, cab" value={form.title} onChange={e => setForm({...form,title:e.target.value})}/></label>
          <label className="field-label">Amount (₹)<div className="amount-input"><IndianRupee size={19}/><input required min="1" step="0.01" type="number" placeholder="0" value={form.amount} onChange={e => setForm({...form,amount:e.target.value})}/></div></label>
          <label className="field-label">Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{CATEGORIES.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
          <label className="field-label">Date<input required type="date" value={form.date} onChange={e => setForm({...form,date:e.target.value})}/></label>
          <label className="field-label">Note <span className="optional">(optional)</span><input placeholder="Add a little detail" value={form.note} onChange={e => setForm({...form,note:e.target.value})}/></label>
          <button className="primary submit-btn" type="submit"><Plus size={18}/> Save expense</button>
        </form>
      </div>}
    </div>
  );
}

export default App;