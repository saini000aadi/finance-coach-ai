import React, { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Goals from './pages/Goals'
import Savings from './pages/Savings'
import AiChat from './pages/AiChat'

export default function App() {
  const { user, logout } = useAuth()
  const [activePage, setActivePage] = useState('dashboard')

  if (!user) return (
    <BrowserRouter>
      <AuthPage />
    </BrowserRouter>
  )

  const navItems = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'transactions', label: '💳 Transactions' },
    { id: 'goals', label: '🎯 Goals' },
    { id: 'savings', label: '💡 Savings & Invest' },
    { id: 'ai-chat', label: '🤖 Ask AI' },
  ]

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard onNavigate={setActivePage} />
      case 'transactions': return <Transactions />
      case 'goals': return <Goals />
      case 'savings': return <Savings />
      case 'ai-chat': return <AiChat />
      default: return <Dashboard onNavigate={setActivePage} />
    }
  }

  return (
    <BrowserRouter>
      <div style={styles.app}>
        <div style={styles.sidebar}>
          <div style={styles.logo}>
            <h2 style={styles.logoText}>💰 FinanceCoach</h2>
            <p style={styles.logoSub}>AI Powered</p>
          </div>
          <nav style={styles.nav}>
            {navItems.map(item => (
              <button
                key={item.id}
                style={{ ...styles.navItem, ...(activePage === item.id ? styles.activeNav : {}) }}
                onClick={() => setActivePage(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div style={styles.userBox}>
            <p style={styles.userName}>👤 {user.name}</p>
            <p style={styles.userEmail}>{user.email}</p>
            <button style={styles.logoutBtn} onClick={logout}>Logout</button>
          </div>
        </div>
        <div style={styles.main}>
          {renderPage()}
        </div>
      </div>
    </BrowserRouter>
  )
}

const styles = {
  app: { display: 'flex', minHeight: '100vh', background: '#0f172a' },
  sidebar: {
    width: '240px', minHeight: '100vh', background: 'rgba(255,255,255,0.03)',
    borderRight: '1px solid rgba(255,255,255,0.08)', display: 'flex',
    flexDirection: 'column', padding: '20px', flexShrink: 0
  },
  logo: { marginBottom: '30px', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  logoText: { color: '#fff', fontSize: '18px', margin: '0 0 4px 0' },
  logoSub: { color: '#4ade80', fontSize: '12px', margin: 0 },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' },
  navItem: {
    background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)',
    padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', fontSize: '14px'
  },
  activeNav: { background: 'rgba(74,222,128,0.15)', color: '#4ade80', fontWeight: 'bold' },
  userBox: { borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' },
  userName: { color: '#fff', fontSize: '14px', margin: '0 0 4px 0', fontWeight: 'bold' },
  userEmail: { color: 'rgba(255,255,255,0.4)', fontSize: '12px', margin: '0 0 12px 0' },
  logoutBtn: {
    width: '100%', background: 'rgba(239,68,68,0.2)', color: '#ef4444',
    border: '1px solid rgba(239,68,68,0.3)', padding: '8px', borderRadius: '8px', cursor: 'pointer'
  },
  main: { flex: 1, overflowY: 'auto', padding: '10px' }
}
