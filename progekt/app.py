from flask import Flask, render_template, jsonify, request
import sqlite3
import os

app = Flask(__name__)

def init_db():
    conn = sqlite3.connect('cars.db')
    c = conn.cursor()
    
    c.execute('''CREATE TABLE IF NOT EXISTS orders
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  username TEXT NOT NULL,
                  car_name TEXT NOT NULL,
                  action_type TEXT NOT NULL,
                  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    conn.commit()
    conn.close()

def get_cars():
    return [
        {
            'id': 1,
            'name': 'BMW M3',
            'image': '1.jpg',
            'rent_price': '2000 / 30 дней', 
            'buy_price': 24000,
            'car_text': 'Это BMW M3 - спортивний седан з відмінними характеристиками.'
        },
        {
            'id': 2,
            'name': 'Chevrolet Camaro',
            'image': '2.jpg',
            'rent_price': '4000 / 30 дней', 
            'buy_price': 22000,
            'car_text': 'Chevrolet Camaro - американський мускулкар з потужним двигуном.'
        },
        {
            'id': 3,
            'name': 'Ford Mustang', 
            'image': '3.jpg',
            'rent_price': '5000 / 30 дней', 
            'buy_price': 31000,
            'car_text': 'Ford Mustang - легендарний спортивний автомобіль.'
        }
    ]

@app.route('/')
def home():
    return render_template('index.html')


@app.route('/api/cars')
def api_cars():
    return jsonify(get_cars()), 200


@app.route('/api/order', methods=['POST'])
def api_order():
    data = request.json
    username = data.get('username')
    car_name = data.get('car_name')
    action_type = data.get('action_type')
    

    conn = sqlite3.connect('cars.db')
    c = conn.cursor()
    c.execute("INSERT INTO orders (username, car_name, action_type) VALUES (?, ?, ?)",
             (username, car_name, action_type))
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'message': 'Заказ сохранен'})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)