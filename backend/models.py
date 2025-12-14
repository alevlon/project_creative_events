from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


# Таблиця для заходів (концерти, виставки, вистави)
class Event(db.Model):
  id = db.Column(db.Integer, primary_key=True)
  title = db.Column(db.String(100), nullable=False)
  description = db.Column(db.Text, nullable=False)
  city = db.Column(db.String(50), nullable=False)
  category = db.Column(db.String(50),
                       nullable=False)  # Наприклад: "Концерт", "Вистава", "Виставка"
  date = db.Column(db.String(50), nullable=False)
  price = db.Column(db.Float, default=0.0)

  # Для демонстрації "краси" (URL зображення)
  image_url = db.Column(db.String(255), nullable=True)

  def to_dict(self):
    """Конвертація об'єкта в словник для JSON відповіді."""
    return {
      'id': self.id,
      'title': self.title,
      'description': self.description,
      'city': self.city,
      'category': self.category,
      'date': self.date,
      'price': self.price,
      'image_url': self.image_url
    }


# Таблиця для користувачів (потрібна для рекомендацій)
class User(db.Model):
  id = db.Column(db.Integer, primary_key=True)
  username = db.Column(db.String(80), unique=True, nullable=False)

  # Поле для зберігання "вподобань" (спрощено, наприклад, категорій, які він відвідував)
  preferences = db.Column(db.String(255),
                          default='')  # Наприклад: 'Концерт,Вистава'

  def to_dict(self):
    return {
      'id': self.id,
      'username': self.username,
      'preferences': self.preferences.split(',')
    }