import React, { useEffect, useState } from 'react'
import { getTransactions, addTransaction, uploadStatement, deleteTransaction } from '../services/api'

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ date: '', description: '', amount: '', type: 'debit', category: 'Food' })

  const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Medical', 'Education', 'Salary', 'Others']

  useEffect(() => { fetchTransactions() }, [])

  const fetchTransactions = async () => {
    try {
      const res = await getTransactions()
      setTransactions(res.data)
    } catch (err) { console.log(err) }
    finally { setLoading(false) }
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('statement', file)
      await uploadStatement(formData)
      alert('Statement uploaded successfully!')
      fetchTransactions()
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message))
    } finally { setUploading(false) }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      await addTransaction(form)
      setShowForm(false)
      setForm({ date: '', description: '', amount: '', type: 'debit', category: 'Food' })
      fetchTransactions()
    } catch (err) { alert('Failed to add transaction') }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return
    try {
      await deleteTransaction(id)
      fetchTransactions()
    } catch (err) { alert('Failed to delete') }
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>💳 Transactions</h2>

      {/* Action Buttons */}
      <div style={styles.actions}>
        <label style={styles.uploadBtn}>
          {uploading ? '⏳ Uploading...' : '📄 Upload Bank Statement (PDF)'}
          <input type="file" accept=".pdf" onChange={handleUpload} style={{ display: 'none' }} />
        </label>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>+ Add Manually</button>
      </div>

      {/* Add Form */}
      {showForm && (
        <form onSubmit={handleAdd} style={styles.form}>
          <input style={styles.input} type="date" value={form.date}
            onChange={e => setForm({ ...form, date: e.target.value })} required />
          <input style={styles.input} placeholder="Description" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} required />
          <input style={styles.input} type="number" placeholder="Amount (₹)" value={form.amount}
            onChange={e => setForm({ ...form, amount: e.target.value })} required />
          <select style={styles.input} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            <option value="debit">Debit</option>
            <option value="credit">Credit</option>
          </select>
          <select style={styles.input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button style={styles.saveBtn} type="submit">Save Transaction</button>
        </form>
      )}

      {/* Transactions Table */}
      {loading ? <p style={styles.loading}>Loading...</p> : (
        <div style={styles.tableBox}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Description</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Amount</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Anomaly</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length > 0 ? transactions.map(t => (
                <tr key={t.id}>
                  <td style={styles.td}>{new Date(t.date).toLocaleDateString()}</td>
                  <td style={styles.td}>{t.description}</td>
                  <td style={styles.td}>
                    <span style={styles.badge}>{t.category}</span>
                  </td>
                  <td style={{ ...styles.td, color: t.type === 'credit' ? '#4ade80' : '#ef4444' }}>
                    ₹{t.amount}
                  </td>
                  <td style={styles.td}>{t.type}</td>
                  <td style={styles.td}>
                    {t.is_anomaly ? <span style={styles.anomalyBadge}>⚠️ Suspicious</span> : '✅ Normal'}
                  </td>
                  <td style={styles.td}>
                    <button style={styles.deleteBtn} onClick={() => handleDelete(t.id)}>🗑️</button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="7" style={{ ...styles.td, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                  No transactions found. Upload a statement or add manually!
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { padding: '20px' },
  title: { color: '#fff', fontSize: '24px', marginBottom: '20px' },
  actions: { display: 'flex', gap: '12px', marginBottom: '20px' },
  uploadBtn: {
    background: 'linear-gradient(135deg, #60a5fa, #3b82f6)', color: '#fff',
    border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
  },
  addBtn: {
    background: 'linear-gradient(135deg, #4ade80, #22c55e)', color: '#1a1a2e',
    border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
  },
  form: {
    background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px',
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px'
  },
  input: {
    padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.07)', color: '#fff', fontSize: '14px'
  },
  saveBtn: {
    background: '#4ade80', color: '#1a1a2e', border: 'none',
    padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', gridColumn: 'span 3'
  },
  tableBox: { background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px', overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { color: 'rgba(255,255,255,0.6)', padding: '10px', textAlign: 'left', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  td: { color: '#fff', padding: '10px', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  badge: { background: 'rgba(96,165,250,0.2)', color: '#60a5fa', padding: '3px 8px', borderRadius: '12px', fontSize: '12px' },
  anomalyBadge: { background: 'rgba(239,68,68,0.2)', color: '#ef4444', padding: '3px 8px', borderRadius: '12px', fontSize: '12px' },
  deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' },
  loading: { color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: '30px' }
}
