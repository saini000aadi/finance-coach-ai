import React, { useEffect, useState } from 'react'
import { getGoals, createGoal, updateGoal, deleteGoal } from '../services/api'

export default function Goals() {
  const [goals, setGoals] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ goal_name: '', target_amount: '', deadline: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchGoals() }, [])

  const fetchGoals = async () => {
    try {
      const res = await getGoals()
      setGoals(res.data)
    } catch (err) { console.log(err) }
    finally { setLoading(false) }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await createGoal(form)
      setShowForm(false)
      setForm({ goal_name: '', target_amount: '', deadline: '' })
      fetchGoals()
    } catch (err) { alert('Failed to create goal') }
  }

  const handleUpdate = async (id, current_savings) => {
    const amount = prompt('Enter amount saved so far (₹):')
    if (!amount) return
    try {
      await updateGoal(id, { current_savings: parseFloat(amount) })
      fetchGoals()
    } catch (err) { alert('Failed to update') }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return
    try {
      await deleteGoal(id)
      fetchGoals()
    } catch (err) { alert('Failed to delete') }
  }

  const getProgress = (current, target) => Math.min((current / target) * 100, 100).toFixed(0)

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>🎯 Goal Tracker</h2>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>+ New Goal</button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} style={styles.form}>
          <h3 style={{ color: '#fff', margin: '0 0 15px 0' }}>Create New Goal</h3>
          <input style={styles.input} placeholder="Goal Name (e.g. Buy a Car)" value={form.goal_name}
            onChange={e => setForm({ ...form, goal_name: e.target.value })} required />
          <input style={styles.input} type="number" placeholder="Target Amount (₹)" value={form.target_amount}
            onChange={e => setForm({ ...form, target_amount: e.target.value })} required />
          <input style={styles.input} type="date" value={form.deadline}
            onChange={e => setForm({ ...form, deadline: e.target.value })} required />
          <button style={styles.saveBtn} type="submit">Create Goal</button>
        </form>
      )}

      {loading ? <p style={styles.loading}>Loading...</p> : (
        <div style={styles.goalsGrid}>
          {goals.length > 0 ? goals.map(goal => (
            <div key={goal.id} style={styles.goalCard}>
              <div style={styles.goalHeader}>
                <h3 style={styles.goalName}>{goal.goal_name}</h3>
                <span style={{ ...styles.statusBadge, background: goal.status === 'completed' ? 'rgba(74,222,128,0.2)' : 'rgba(96,165,250,0.2)', color: goal.status === 'completed' ? '#4ade80' : '#60a5fa' }}>
                  {goal.status === 'completed' ? '✅ Completed' : '🔄 Active'}
                </span>
              </div>

              <div style={styles.amounts}>
                <div>
                  <p style={styles.amountLabel}>Saved</p>
                  <p style={{ ...styles.amountValue, color: '#4ade80' }}>₹{goal.current_savings}</p>
                </div>
                <div>
                  <p style={styles.amountLabel}>Target</p>
                  <p style={styles.amountValue}>₹{goal.target_amount}</p>
                </div>
                <div>
                  <p style={styles.amountLabel}>Monthly Need</p>
                  <p style={{ ...styles.amountValue, color: '#f59e0b' }}>₹{goal.monthly_required}</p>
                </div>
              </div>

              <div style={styles.progressBar}>
                <div style={{ ...styles.progressFill, width: `${getProgress(goal.current_savings, goal.target_amount)}%` }} />
              </div>
              <p style={styles.progressText}>{getProgress(goal.current_savings, goal.target_amount)}% completed</p>

              <p style={styles.deadline}>📅 Deadline: {new Date(goal.deadline).toLocaleDateString()}</p>

              <div style={styles.goalActions}>
                <button style={styles.updateBtn} onClick={() => handleUpdate(goal.id, goal.current_savings)}>
                  💰 Update Savings
                </button>
                <button style={styles.deleteBtn} onClick={() => handleDelete(goal.id)}>🗑️ Delete</button>
              </div>
            </div>
          )) : (
            <div style={styles.empty}>
              <p style={styles.emptyText}>No goals yet! Create your first financial goal 🎯</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { padding: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  title: { color: '#fff', fontSize: '24px', margin: 0 },
  addBtn: { background: 'linear-gradient(135deg, #4ade80, #22c55e)', color: '#1a1a2e', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  form: { background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '12px' },
  input: { padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.07)', color: '#fff', fontSize: '14px' },
  saveBtn: { background: '#4ade80', color: '#1a1a2e', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  goalsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' },
  goalCard: { background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px', border: '1px solid rgba(255,255,255,0.1)' },
  goalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' },
  goalName: { color: '#fff', fontSize: '16px', margin: 0 },
  statusBadge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
  amounts: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '15px' },
  amountLabel: { color: 'rgba(255,255,255,0.5)', fontSize: '12px', margin: '0 0 4px 0' },
  amountValue: { color: '#fff', fontSize: '16px', fontWeight: 'bold', margin: 0 },
  progressBar: { background: 'rgba(255,255,255,0.1)', borderRadius: '10px', height: '8px', marginBottom: '8px' },
  progressFill: { background: 'linear-gradient(90deg, #4ade80, #22c55e)', borderRadius: '10px', height: '100%', transition: 'width 0.3s ease' },
  progressText: { color: 'rgba(255,255,255,0.6)', fontSize: '12px', margin: '0 0 10px 0' },
  deadline: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 15px 0' },
  goalActions: { display: 'flex', gap: '8px' },
  updateBtn: { flex: 1, background: 'rgba(96,165,250,0.2)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  deleteBtn: { background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  loading: { color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: '30px' },
  empty: { gridColumn: '1/-1', textAlign: 'center', padding: '40px' },
  emptyText: { color: 'rgba(255,255,255,0.4)', fontSize: '16px' }
}
