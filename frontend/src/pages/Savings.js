import React, { useEffect, useState } from 'react'
import { getSavingsPlan, getInvestmentAdvice } from '../services/api'

export default function Savings() {
  const [plan, setPlan] = useState(null)
  const [investments, setInvestments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [planRes, invRes] = await Promise.all([getSavingsPlan(), getInvestmentAdvice()])
        setPlan(planRes.data)
        setInvestments(invRes.data.advice || [])
      } catch (err) { console.log(err) }
      finally { setLoading(false) }
    }
    fetchData()
  }, [])

  const statusColors = {
    'Critical': '#ef4444',
    'Below Average': '#f59e0b',
    'Good': '#60a5fa',
    'Excellent': '#4ade80'
  }

  if (loading) return <p style={{ color: '#fff', padding: '30px' }}>Loading...</p>

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>💡 Savings & Investment Advisor</h2>

      {/* Savings Plan */}
      {plan && (
        <div style={styles.planBox}>
          <div style={styles.planHeader}>
            <h3 style={styles.planTitle}>📊 Your Savings Analysis</h3>
            <span style={{ ...styles.statusBadge, background: `${statusColors[plan.status]}22`, color: statusColors[plan.status] }}>
              {plan.status}
            </span>
          </div>

          <p style={styles.message}>{plan.message}</p>

          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <p style={styles.statLabel}>Monthly Income</p>
              <p style={{ ...styles.statValue, color: '#4ade80' }}>₹{plan.income}</p>
            </div>
            <div style={styles.statCard}>
              <p style={styles.statLabel}>Avg Monthly Expense</p>
              <p style={{ ...styles.statValue, color: '#ef4444' }}>₹{plan.avg_monthly_expense}</p>
            </div>
            <div style={styles.statCard}>
              <p style={styles.statLabel}>Monthly Surplus</p>
              <p style={{ ...styles.statValue, color: '#60a5fa' }}>₹{plan.surplus}</p>
            </div>
            <div style={styles.statCard}>
              <p style={styles.statLabel}>Savings Rate</p>
              <p style={{ ...styles.statValue, color: '#f59e0b' }}>{plan.savings_rate}%</p>
            </div>
          </div>

          <div style={styles.tipsBox}>
            <h4 style={styles.tipsTitle}>💡 AI Tips for You:</h4>
            {plan.tips?.map((tip, i) => (
              <div key={i} style={styles.tip}>✅ {tip}</div>
            ))}
          </div>

          <div style={styles.recommendBox}>
            <p style={styles.recommendText}>
              💰 Recommended Monthly Savings: <strong style={{ color: '#4ade80' }}>₹{plan.recommended_savings}</strong>
            </p>
          </div>
        </div>
      )}

      {/* Investment Advice */}
      <div style={styles.investBox}>
        <h3 style={styles.planTitle}>📈 Investment Recommendations</h3>
        <div style={styles.investGrid}>
          {investments.map((inv, i) => (
            <div key={i} style={styles.investCard}>
              <h4 style={styles.investName}>{inv.name}</h4>
              <div style={styles.investStats}>
                <div>
                  <p style={styles.investLabel}>Expected Return</p>
                  <p style={{ ...styles.investValue, color: '#4ade80' }}>{inv.return}</p>
                </div>
                <div>
                  <p style={styles.investLabel}>Risk Level</p>
                  <p style={{ ...styles.investValue, color: inv.risk === 'Low' || inv.risk === 'Very Low' ? '#4ade80' : inv.risk === 'Medium' ? '#f59e0b' : '#ef4444' }}>
                    {inv.risk}
                  </p>
                </div>
              </div>
              <p style={styles.investDesc}>{inv.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: { padding: '20px' },
  title: { color: '#fff', fontSize: '24px', marginBottom: '20px' },
  planBox: { background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '24px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.1)' },
  planHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  planTitle: { color: '#fff', fontSize: '18px', margin: 0 },
  statusBadge: { padding: '6px 14px', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold' },
  message: { color: 'rgba(255,255,255,0.7)', marginBottom: '20px', fontSize: '15px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' },
  statCard: { background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '16px' },
  statLabel: { color: 'rgba(255,255,255,0.5)', fontSize: '12px', margin: '0 0 6px 0' },
  statValue: { fontSize: '20px', fontWeight: 'bold', margin: 0 },
  tipsBox: { background: 'rgba(74,222,128,0.05)', borderRadius: '10px', padding: '16px', marginBottom: '16px' },
  tipsTitle: { color: '#4ade80', margin: '0 0 12px 0' },
  tip: { color: 'rgba(255,255,255,0.8)', padding: '6px 0', fontSize: '14px' },
  recommendBox: { background: 'rgba(74,222,128,0.1)', borderRadius: '10px', padding: '16px', textAlign: 'center' },
  recommendText: { color: '#fff', fontSize: '16px', margin: 0 },
  investBox: { background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '24px' },
  investGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginTop: '16px' },
  investCard: { background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '16px', border: '1px solid rgba(255,255,255,0.1)' },
  investName: { color: '#fff', margin: '0 0 12px 0', fontSize: '15px' },
  investStats: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' },
  investLabel: { color: 'rgba(255,255,255,0.5)', fontSize: '11px', margin: '0 0 4px 0' },
  investValue: { fontSize: '16px', fontWeight: 'bold', margin: 0 },
  investDesc: { color: 'rgba(255,255,255,0.6)', fontSize: '12px', margin: 0 }
}
