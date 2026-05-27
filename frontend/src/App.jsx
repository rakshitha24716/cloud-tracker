import { useState, useEffect } from "react";

const API = "http://localhost:8000";

export default function App() {
  const [costs, setCosts]       = useState([]);
  const [summary, setSummary]   = useState([]);
  const [provider, setProvider] = useState("AWS");
  const [service, setService]   = useState("");
  const [amount, setAmount]     = useState("");
  const [loading, setLoading]   = useState(false);
  const [msg, setMsg]           = useState("");

  // Load costs and summary when page opens
  useEffect(() => {
    fetchCosts();
    fetchSummary();
  }, []);

  const fetchCosts = async () => {
    const res  = await fetch(`${API}/costs`);
    const data = await res.json();
    setCosts(data);
  };

  const fetchSummary = async () => {
    const res  = await fetch(`${API}/costs/summary/by-provider`);
    const data = await res.json();
    setSummary(data);
  };

  const addCost = async () => {
    if (!service || !amount) {
      setMsg("Please fill in service and amount!");
      return;
    }
    setLoading(true);
    await fetch(`${API}/costs`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({
        provider,
        service,
        amount: parseFloat(amount)
      })
    });
    setService("");
    setAmount("");
    setMsg("Cost added!");
    fetchCosts();
    fetchSummary();
    setLoading(false);
    setTimeout(() => setMsg(""), 2000);
  };

  const deleteCost = async (id) => {
    await fetch(`${API}/costs/${id}`, { method: "DELETE" });
    fetchCosts();
    fetchSummary();
  };

  const providerColor = (p) => {
    if (p === "AWS")   return "#FF9900";
    if (p === "GCP")   return "#4285F4";
    if (p === "Azure") return "#0078D4";
    return "#888";
  };

  return (
    <div style={s.page}>

      {/* HEADER */}
      <div style={s.header}>
        <h1 style={s.title}>☁️ Cloud Cost Tracker</h1>
        <p style={s.sub}>Track your AWS, GCP & Azure spend in one place</p>
      </div>

      {/* SUMMARY CARDS */}
      <div style={s.cards}>
        {summary.map(item => (
          <div key={item.provider} style={{...s.card, borderTop: `4px solid ${providerColor(item.provider)}`}}>
            <div style={{...s.cardProvider, color: providerColor(item.provider)}}>{item.provider}</div>
            <div style={s.cardAmount}>${item.total_spend.toFixed(2)}</div>
            <div style={s.cardSub}>{item.num_entries} entries</div>
          </div>
        ))}
        {summary.length > 0 && (
          <div style={{...s.card, borderTop: "4px solid #1a472a"}}>
            <div style={{...s.cardProvider, color: "#1a472a"}}>TOTAL</div>
            <div style={s.cardAmount}>
              ${summary.reduce((sum, i) => sum + i.total_spend, 0).toFixed(2)}
            </div>
            <div style={s.cardSub}>all providers</div>
          </div>
        )}
      </div>

      {/* ADD COST FORM */}
      <div style={s.form}>
        <h2 style={s.formTitle}>Add Cost Entry</h2>
        <div style={s.formRow}>
          <select value={provider} onChange={e => setProvider(e.target.value)} style={s.select}>
            <option>AWS</option>
            <option>GCP</option>
            <option>Azure</option>
          </select>
          <input
            style={s.input}
            placeholder="Service (e.g. EC2, S3)"
            value={service}
            onChange={e => setService(e.target.value)}
          />
          <input
            style={s.input}
            placeholder="Amount (USD)"
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
          <button style={s.button} onClick={addCost} disabled={loading}>
            {loading ? "Adding..." : "Add"}
          </button>
        </div>
        {msg && <p style={s.msg}>{msg}</p>}
      </div>

      {/* COSTS TABLE */}
      <div style={s.tableBox}>
        <h2 style={s.formTitle}>All Cost Entries</h2>
        {costs.length === 0 ? (
          <p style={{color: "#888", textAlign: "center", padding: "20px"}}>
            No entries yet. Add your first cost above!
          </p>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Provider</th>
                <th style={s.th}>Service</th>
                <th style={s.th}>Amount</th>
                <th style={s.th}>Date</th>
                <th style={s.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {costs.map(c => (
                <tr key={c.id} style={s.tr}>
                  <td style={s.td}>
                    <span style={{...s.badge, background: providerColor(c.provider)}}>
                      {c.provider}
                    </span>
                  </td>
                  <td style={s.td}>{c.service}</td>
                  <td style={s.td}><b>${c.amount.toFixed(2)}</b></td>
                  <td style={s.td}>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td style={s.td}>
                    <button style={s.delBtn} onClick={() => deleteCost(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}

const s = {
  page:         { maxWidth: "900px", margin: "0 auto", padding: "24px", fontFamily: "Arial, sans-serif" },
  header:       { textAlign: "center", marginBottom: "28px" },
  title:        { fontSize: "32px", margin: "0", color: "#1a472a" },
  sub:          { color: "#666", margin: "6px 0 0" },
  cards:        { display: "flex", gap: "16px", marginBottom: "28px", flexWrap: "wrap" },
  card:         { flex: "1", minWidth: "140px", background: "white", borderRadius: "10px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" },
  cardProvider: { fontWeight: "bold", fontSize: "14px", marginBottom: "6px" },
  cardAmount:   { fontSize: "26px", fontWeight: "bold", color: "#111" },
  cardSub:      { fontSize: "12px", color: "#888", marginTop: "4px" },
  form:         { background: "white", borderRadius: "10px", padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginBottom: "24px" },
  formTitle:    { margin: "0 0 14px", fontSize: "18px", color: "#1a472a" },
  formRow:      { display: "flex", gap: "10px", flexWrap: "wrap" },
  select:       { padding: "10px", borderRadius: "6px", border: "1px solid #ddd", fontSize: "14px" },
  input:        { flex: "1", minWidth: "140px", padding: "10px", borderRadius: "6px", border: "1px solid #ddd", fontSize: "14px" },
  button:       { padding: "10px 24px", background: "#1a472a", color: "white", border: "none", borderRadius: "6px", fontSize: "14px", cursor: "pointer" },
  msg:          { color: "#1a472a", marginTop: "8px", fontWeight: "bold" },
  tableBox:     { background: "white", borderRadius: "10px", padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" },
  table:        { width: "100%", borderCollapse: "collapse" },
  thead:        { background: "#f5f5f5" },
  th:           { padding: "10px 14px", textAlign: "left", fontSize: "13px", color: "#555", fontWeight: "bold" },
  tr:           { borderBottom: "1px solid #f0f0f0" },
  td:           { padding: "10px 14px", fontSize: "14px" },
  badge:        { color: "white", padding: "3px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "bold" },
  delBtn:       { background: "#ff4d4d", color: "white", border: "none", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "12px" },
};