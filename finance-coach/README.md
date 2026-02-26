# AI Personal Finance Coach

## Project Structure
```
finance-coach/
  backend/      → Node.js + Express API
  ml-service/   → Python Flask ML Service
  frontend/     → React App (create separately)
```

## ⚡ Quick Setup Guide

### STEP 1 - Setup Database (PostgreSQL)
Open pgAdmin or psql and run:
```sql
CREATE DATABASE finance_coach;
```

### STEP 2 - Configure .env file
Open backend/.env and update:
```
DB_PASSWORD=YOUR_POSTGRES_PASSWORD
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

### STEP 3 - Install Backend Dependencies
```bash
cd backend
npm install
```

### STEP 4 - Install ML Service Dependencies
```bash
cd ml-service
pip install flask flask-cors
```

### STEP 5 - Run All Services

Open 3 CMD windows:

CMD 1 - Backend:
```bash
cd backend
npm run dev
```

CMD 2 - ML Service:
```bash
cd ml-service
python app.py
```

CMD 3 - Frontend:
```bash
cd frontend
npm start
```

## ✅ Running Ports
- Frontend  → http://localhost:3000
- Backend   → http://localhost:5000
- ML Service → http://localhost:8000

## 📋 API Endpoints

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET  /api/auth/profile

### Transactions
- POST /api/transactions/upload
- GET  /api/transactions
- GET  /api/transactions/summary
- POST /api/transactions/add
- DELETE /api/transactions/:id

### Goals
- POST /api/goals/create
- GET  /api/goals
- PUT  /api/goals/:id
- DELETE /api/goals/:id

### Savings
- GET /api/savings/plan
- GET /api/savings/investment-advice
