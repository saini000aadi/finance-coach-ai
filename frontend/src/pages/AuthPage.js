import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    monthly_income: '', risk_appetite: 'medium', age: ''
  })
  const { login, register, loading, error } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isLogin) {
      const success = await login(form.email, form.password)
      if (success) navigate('/dashboard')
    } else {
      const success = await register(form)
      if (success) {
        alert('Registered successfully! Please login.')
        setIsLogin(true)
      }
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.logo}>💰 FinanceCoach</h1>
          <p style={styles.subtitle}>AI Powered Personal Finance Manager</p>
        </div>

        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(isLogin ? styles.activeTab : {}) }}
            onClick={() => setIsLogin(true)}
          >Login</button>
          <button
            style={{ ...styles.tab, ...(!isLogin ? styles.activeTab : {}) }}
            onClick={() => setIsLogin(false)}
          >Register</button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <input style={styles.input} name="name" placeholder="Full Name"
              value={form.name} onChange={handleChange} required />
          )}
          <input style={styles.input} name="email" type="email" placeholder="Email"
            value={form.email} onChange={handleChange} required />
          <input style={styles.input} name="password" type="password" placeholder="Password"
            value={form.password} onChange={handleChange} required />
          {!isLogin && (
            <>
              <input style={styles.input} name="phone" placeholder="Phone Number"
                value={form.phone} onChange={handleChange} />
              <input style={styles.input} name="monthly_income" type="number"
                placeholder="Monthly Income (₹)" value={form.monthly_income} onChange={handleChange} />
              <input style={styles.input} name="age" type="number" placeholder="Age"
                value={form.age} onChange={handleChange} />
              <select style={styles.input} name="risk_appetite" value={form.risk_appetite} onChange={handleChange}>
                <option value="low">Low Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="high">High Risk</option>
              </select>
            </>
          )}
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Register')}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
  },
  card: {
    background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)',
    borderRadius: '20px', padding: '40px', width: '100%', maxWidth: '420px',
    border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
  },
  header: { textAlign: 'center', marginBottom: '30px' },
  logo: { color: '#fff', fontSize: '28px', margin: '0 0 8px 0' },
  subtitle: { color: 'rgba(255,255,255,0.6)', fontSize: '14px', margin: 0 },
  tabs: { display: 'flex', marginBottom: '25px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '4px' },
  tab: {
    flex: 1, padding: '10px', border: 'none', background: 'transparent',
    color: 'rgba(255,255,255,0.6)', cursor: 'pointer', borderRadius: '8px', fontSize: '15px'
  },
  activeTab: { background: '#4ade80', color: '#1a1a2e', fontWeight: 'bold' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  input: {
    padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.07)', color: '#fff', fontSize: '14px', outline: 'none'
  },
  button: {
    padding: '14px', borderRadius: '10px', border: 'none',
    background: 'linear-gradient(135deg, #4ade80, #22c55e)',
    color: '#1a1a2e', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginTop: '8px'
  },
  error: {
    background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.5)',
    color: '#fca5a5', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '14px'
  }
}
