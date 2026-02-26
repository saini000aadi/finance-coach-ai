import React, { useState } from 'react'
import { askAI } from '../services/aiService'

const AiChat = () => {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  const handleAsk = async () => {
    if (!question.trim()) return

    const userMessage = { role: 'user', text: question }
    setMessages(prev => [...prev, userMessage])
    setQuestion('')
    setLoading(true)

    try {
      const res = await askAI(question)
      const aiMessage = { role: 'ai', text: res.data.answer }
      setMessages(prev => [...prev, aiMessage])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: '❌ Error: ' + err.message }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleAsk()
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>🤖 AI Finance Advisor</h2>

      <div style={styles.chatBox}>
        {messages.length === 0 && (
          <p style={styles.placeholder}>Ask me anything about your finances...</p>
        )}
        {messages.map((msg, index) => (
          <div key={index} style={msg.role === 'user' ? styles.userMsg : styles.aiMsg}>
            <span style={styles.roleLabel}>{msg.role === 'user' ? '👤 You' : '🤖 AI'}</span>
            <p style={styles.msgText}>{msg.text}</p>
          </div>
        ))}
        {loading && (
          <div style={styles.aiMsg}>
            <span style={styles.roleLabel}>🤖 AI</span>
            <p style={styles.msgText}>Thinking...</p>
          </div>
        )}
      </div>

      <div style={styles.inputRow}>
        <input
          style={styles.input}
          type="text"
          placeholder="Ask about your spending, savings..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button style={styles.button} onClick={handleAsk} disabled={loading}>
          {loading ? '...' : 'Ask'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '30px',
    color: '#fff',
    maxWidth: '800px',
    margin: '0 auto'
  },
  heading: {
    fontSize: '24px',
    marginBottom: '20px',
    color: '#4ade80'
  },
  chatBox: {
    background: '#1a1a2e',
    borderRadius: '12px',
    padding: '20px',
    minHeight: '400px',
    maxHeight: '500px',
    overflowY: 'auto',
    marginBottom: '20px'
  },
  placeholder: {
    color: '#666',
    textAlign: 'center',
    marginTop: '150px'
  },
  userMsg: {
    background: '#16213e',
    borderRadius: '10px',
    padding: '12px',
    marginBottom: '12px',
    borderLeft: '3px solid #4ade80'
  },
  aiMsg: {
    background: '#0f3460',
    borderRadius: '10px',
    padding: '12px',
    marginBottom: '12px',
    borderLeft: '3px solid #60a5fa'
  },
  roleLabel: {
    fontSize: '12px',
    color: '#aaa',
    marginBottom: '5px',
    display: 'block'
  },
  msgText: {
    margin: 0,
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap'
  },
  inputRow: {
    display: 'flex',
    gap: '10px'
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #333',
    background: '#1a1a2e',
    color: '#fff',
    fontSize: '14px'
  },
  button: {
    padding: '12px 24px',
    borderRadius: '8px',
    border: 'none',
    background: '#4ade80',
    color: '#000',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '14px'
  }
}

export default AiChat
 
