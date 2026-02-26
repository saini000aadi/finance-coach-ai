import React, { useEffect, useState } from 'react'
import { getSummary, getTransactions } from '../services/api'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

const COLORS = ['#4ade80', '#60a5fa', '#f59e0b', '#ef4444', '#a78bfa', '#fb7185', '#34d399', '#fbbf24']

export default function Dashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, txRes] = await Promise.all([getSummary(), getTransactions()])
        setSummary(summaryRes.data)
        setTransactions(txRes.data.slice(0, 5))
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const pieData = summary ? Object.entries(summary.categoryWise || {}).map(([name, value]) => ({ name, value })) : []

  if (loading) return <div style={styles.loading}>Loading...</div>

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📊 Dashboard</h2>

      {/* Summary Cards */}
      <div style={styles.cards}>
        <div style={{ ...styles.card, borderColor: '#4ade80' }}>
          <p style={styles.cardLabel}>Total Income</p>
          <h3 style={{ ...styles.cardValue, color: '#4ade80' }}>₹{summary?.totalIncome?.toFixed(2) || 0}</h3>
        </div>
        <div style={{ ...styles.card, borderColor: '#ef4444' }}>
          <p style={styles.cardLabel}>Total Expense</p>
          <h3 style={{ ...styles.cardValue, color: '#ef4444' }}>₹{summary?.totalExpense?.toFixed(2) || 0}</h3>
        </div>
        <div style={{ ...styles.card, borderColor: '#60a5fa' }}>
          <p style={styles.cardLabel}>Net Savings</p>
          <h3 style={{ ...styles.cardValue, color: '#60a5fa' }}>
            ₹{((summary?.totalIncome || 0) - (summary?.totalExpense || 0)).toFixed(2)}
          </h3>
        </div>
      </div>

      {/* Charts */}
      <div style={styles.charts}>
        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Spending by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `₹${v}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={styles.noData}>No transaction data yet</p>}
        </div>

        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Category Breakdown</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={pieData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#fff" tick={{ fontSize: 10 }} />
                <YAxis stroke="#fff" tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => `₹${v}`} />
                <Bar dataKey="value" fill="#4ade80" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={styles.noData}>No transaction data yet</p>}
        </div>
      </div>

      {/* Recent Transactions */}
      <div style={styles.recentBox}>
        <h3 style={styles.chartTitle}>Recent Transactions</h3>
        {transactions.length > 0 ? (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Description</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Amount</th>
                <th style={styles.th}>Type</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id}>
                  <td style={styles.td}>{new Date(t.date).toLocaleDateString()}</td>
                  <td style={styles.td}>{t.description?.slice(0, 25)}</td>
                  <td style={styles.td}>{t.category}</td>
                  <td style={{ ...styles.td, color: t.type === 'credit' ? '#4ade80' : '#ef4444' }}>₹{t.amount}</td>
                  <td style={styles.td}>{t.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={styles.noDataBox}>
            <p style={styles.noData}>No transactions yet!</p>
            <button style={styles.uploadBtn} onClick={() => onNavigate('transactions')}>
              + Upload Bank Statement
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: { padding: '20px' },
  title: { color: '#fff', fontSize: '24px', marginBottom: '20px' },
  loading: { color: '#fff', textAlign: 'center', padding: '50px' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  card: {
    background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px',
    border: '1px solid', borderLeft: '4px solid'
  },
  cardLabel: { color: 'rgba(255,255,255,0.6)', fontSize: '13px', margin: '0 0 8px 0' },
  cardValue: { fontSize: '24px', fontWeight: 'bold', margin: 0 },
  charts: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' },
  chartBox: { background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' },
  chartTitle: { color: '#fff', fontSize: '16px', marginBottom: '15px' },
  recentBox: { background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { color: 'rgba(255,255,255,0.6)', padding: '10px', textAlign: 'left', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  td: { color: '#fff', padding: '10px', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  noData: { color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '20px' },
  noDataBox: { textAlign: 'center' },
  uploadBtn: {
    background: 'linear-gradient(135deg, #4ade80, #22c55e)', color: '#1a1a2e',
    border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
  }
}
