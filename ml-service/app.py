from flask import Flask, request, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

# Category keywords for simple rule-based categorization
CATEGORIES = {
    'Food': ['zomato', 'swiggy', 'restaurant', 'food', 'cafe', 'hotel', 'pizza', 'burger', 'eat'],
    'Travel': ['uber', 'ola', 'rapido', 'petrol', 'fuel', 'bus', 'train', 'flight', 'irctc', 'travel'],
    'Shopping': ['amazon', 'flipkart', 'myntra', 'ajio', 'mall', 'shop', 'store', 'market'],
    'Bills': ['electricity', 'water', 'gas', 'internet', 'wifi', 'mobile', 'recharge', 'bill', 'emi'],
    'Entertainment': ['netflix', 'prime', 'hotstar', 'spotify', 'movie', 'cinema', 'game'],
    'Medical': ['pharmacy', 'hospital', 'doctor', 'medicine', 'clinic', 'health'],
    'Education': ['school', 'college', 'course', 'book', 'fees', 'tuition'],
    'Salary': ['salary', 'credit', 'income', 'bonus', 'stipend'],
}

def categorize_transaction(description):
    description_lower = description.lower()
    for category, keywords in CATEGORIES.items():
        for keyword in keywords:
            if keyword in description_lower:
                return category
    return 'Others'

def detect_anomaly(amount, all_amounts):
    if not all_amounts:
        return False, 0.0
    avg = sum(all_amounts) / len(all_amounts)
    if avg == 0:
        return False, 0.0
    ratio = amount / avg
    if ratio > 5:
        return True, min(ratio / 10, 1.0)
    return False, 0.0

@app.route('/', methods=['GET'])
def home():
    return jsonify({'message': '✅ ML Service is running!'})

@app.route('/categorize', methods=['POST'])
def categorize():
    data = request.json
    transactions = data.get('transactions', [])
    
    for t in transactions:
        t['category'] = categorize_transaction(t.get('description', ''))
    
    return jsonify(transactions)

@app.route('/detect-anomaly', methods=['POST'])
def detect_anomaly_route():
    data = request.json
    transactions = data.get('transactions', [])
    
    amounts = [float(t.get('amount', 0)) for t in transactions if t.get('type') == 'debit']
    
    for t in transactions:
        if t.get('type') == 'debit':
            is_anomaly, score = detect_anomaly(float(t.get('amount', 0)), amounts)
            t['is_anomaly'] = is_anomaly
            t['anomaly_score'] = round(score, 2)
    
    return jsonify(transactions)

@app.route('/savings-plan', methods=['POST'])
def savings_plan():
    data = request.json
    income = float(data.get('income', 0))
    expenses = float(data.get('expenses', 0))
    
    surplus = income - expenses
    savings_rate = (surplus / income * 100) if income > 0 else 0
    
    plan = {
        'surplus': round(surplus, 2),
        'savings_rate': round(savings_rate, 2),
        'recommended_savings': round(income * 0.20, 2)
    }
    
    return jsonify(plan)

@app.route('/predict-expense', methods=['POST'])
def predict_expense():
    data = request.json
    monthly_data = data.get('monthlyData', [])
    
    if not monthly_data:
        return jsonify({'predicted': 0})
    
    # Simple average prediction
    avg = sum(monthly_data) / len(monthly_data)
    # Add small random variation
    predicted = avg * (1 + random.uniform(-0.05, 0.05))
    
    return jsonify({'predicted': round(predicted, 2)})

if __name__ == '__main__':
    print('✅ ML Service running on http://localhost:8000')
    app.run(port=8000, debug=True)
