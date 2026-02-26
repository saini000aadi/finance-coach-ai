import { API } from './api'

export const askAI = (question) => API.post('/chat/ask', { question })
