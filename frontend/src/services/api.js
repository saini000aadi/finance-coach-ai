import axios from 'axios'

export const API = axios.create({
  baseURL: 'http://localhost:5000/api'
})

// Add token to every request automatically
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token')
  if (token) {
    req.headers.Authorization = `Bearer ${token}`
  }
  return req
})

// AUTH
export const register = (data) => API.post('/auth/register', data)
export const login = (data) => API.post('/auth/login', data)
export const getProfile = () => API.get('/auth/profile')
export const updateProfile = (data) => API.put('/auth/profile', data)

// TRANSACTIONS
export const getTransactions = () => API.get('/transactions')
export const getSummary = () => API.get('/transactions/summary')
export const addTransaction = (data) => API.post('/transactions/add', data)
export const uploadStatement = (formData) => API.post('/transactions/upload', formData)
export const deleteTransaction = (id) => API.delete(`/transactions/${id}`)

// GOALS
export const getGoals = () => API.get('/goals')
export const createGoal = (data) => API.post('/goals/create', data)
export const updateGoal = (id, data) => API.put(`/goals/${id}`, data)
export const deleteGoal = (id) => API.delete(`/goals/${id}`)

// SAVINGS
export const getSavingsPlan = () => API.get('/savings/plan')
export const getInvestmentAdvice = () => API.get('/savings/investment-advice')
