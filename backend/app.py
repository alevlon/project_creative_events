from flask import Flask, jsonify, request
from flask_cors import CORS

from models import db, Event, User  # Імпортуємо наші моделі

# 1. Налаштування Flask
app = Flask(__name__)

# ДОДАНО: Налаштування CORS
# Ми дозволяємо запити з будь-якого джерела (resources={r"/*"}),
# але для безпеки краще вказати лише наш фронтенд:
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})

# Якщо ви використовуєте 'http://127.0.0.1:5000' як основну адресу,
# то для локальної розробки часто зручно дозволити всі:
# CORS(app)
# Але краще:
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})

# Конфігурація SQLite. database.db буде створено у корені backend
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Ініціалізація DB
db.init_app(app)


# Запустити ініціалізацію, якщо файл бази даних ще не існує

# --------------------------
# 2. API ЕНДПОІНТИ
# --------------------------

# Ендпоінт для отримання всіх заходів
@app.route('/api/events', methods=['GET'])
def get_all_events():
  """Повертає список всіх заходів."""
  events = Event.query.all()
  # Використовуємо to_dict() для перетворення об'єктів в JSON
  return jsonify([event.to_dict() for event in events])


@app.route('/api/register', methods=['POST'])
def register_user():
  data = request.get_json()
  username = data.get('username')
  preferences_list = data.get('preferences', [])

  if not username or not preferences_list:
    return jsonify({"message": "Username and preferences are required."}), 400

  # Перевірка наявності користувача
  if User.query.filter_by(username=username).first():
    return jsonify({"message": f"User '{username}' already exists."}), 409

  # Конвертуємо список уподобань у рядок, розділений комами
  preferences_str = ",".join(preferences_list)

  new_user = User(username=username, preferences=preferences_str)

  db.session.add(new_user)
  db.session.commit()

  return jsonify({
    "message": "Registration successful.",
    "user_id": new_user.id,
    "username": new_user.username
  }), 201


@app.route('/api/login', methods=['POST'])
def login_user():
  data = request.get_json()
  username = data.get('username')

  if not username:
    return jsonify({"message": "Username is required for login."}), 400

  # Ищем пользователя в базе данных
  user = User.query.filter_by(username=username).first()

  if user:
    return jsonify({
      "message": "Login successful.",
      "user_id": user.id,
      "username": user.username
      # Можно вернуть и preferences, но для логина достаточно ID
    }), 200
  else:
    # 404 Not Found, если пользователь не найден
    return jsonify(
        {"message": f"User '{username}' not found. Please register."}), 404

# Ендпоінт для отримання заходів за ID
@app.route('/api/events/<int:event_id>', methods=['GET'])
def get_event(event_id):
  """Повертає деталі конкретного заходу."""
  event = Event.query.get_or_404(event_id)
  return jsonify(event.to_dict())


# Ендпоінт для рекомендацій (Заглушка)
@app.route('/api/recommendations/<int:user_id>', methods=['GET'])
def get_recommendations(user_id):
  """
  Базовий алгоритм рекомендацій на основі вподобань користувача (Category-based).
  """
  user = User.query.get(user_id)
  if not user:
    return jsonify({"message": "Користувача не знайдено."}), 404

  # Отримуємо вподобання користувача (наприклад, ['Концерт', 'Вистава'])
  preferences = user.preferences.split(',')

  if not preferences or preferences == ['']:
    # Якщо немає вподобань, повертаємо просто всі заходи
    return get_all_events()

    # Фільтруємо заходи, які відповідають будь-якій вподобаній категорії
  recommended_events = Event.query.filter(Event.category.in_(preferences)).all()

  # Для демонстрації: не рекомендуємо захід з ID=1, навіть якщо він підходить,
  # щоб показати, що фільтр працює.
  final_recommendations = [e.to_dict() for e in recommended_events if e.id != 1]

  return jsonify({
    "user": user.username,
    "preferences_used": preferences,
    "recommendations": final_recommendations
  })


# Ендпоінт для Бронювання (Заглушка)
@app.route('/api/book', methods=['POST'])
def book_ticket():
  """Імітація процесу бронювання квитка."""
  data = request.get_json()

  # Перевірка вхідних даних
  if not all(k in data for k in ('event_id', 'user_id', 'quantity')):
    return jsonify({
      "message": "Відсутні необхідні дані (event_id, user_id, quantity)"}), 400

  # Тут має бути реальна логіка (перевірка наявності, списання коштів)
  event = Event.query.get(data['event_id'])

  if event:
    # Імітація успішного бронювання
    return jsonify({
      "message": "Квитки успішно заброньовано!",
      "event_title": event.title,
      "quantity": data['quantity'],
      "total_price": event.price * data['quantity']
    }), 200
  else:
    return jsonify({"message": "Захід не знайдено."}), 404


if __name__ == '__main__':
  # Запуск сервера Flask
  app.run(debug=True)
