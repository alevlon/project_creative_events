from models import db, Event, User


def initialize_database():
  """Створює таблиці та додає тестові дані."""

  # Імпортуємо app тут, щоб уникнути циклічного імпорту,
  # як ми це виправляли раніше.
  from app import app

  with app.app_context():
    # Створення таблиць
    db.create_all()

    # Очищення старих даних для чистого старту
    Event.query.delete()
    User.query.delete()
    db.session.commit()

    # 1. Створення Тестових Заходів (Events)
    events = [
      Event(
          title="Symphony Concert 'Spring'",
          description="Classical music by Mozart and Chopin performed by the National Orchestra.",
          city="Kyiv",
          category="Concert",
          date="2026-03-15",
          price=350.00,
          image_url="https://www.classiccenter.com/assets/img/AthensSymphony2025_Spring_574x431-c661917662.png"
          # Example URL
      ),
      Event(
          title="Modern Art Exhibition",
          description="Exposition of new works by young Ukrainian artists.",
          city="Lviv",
          category="Exhibition",
          date="2026-04-01",
          price=150.00,
          image_url="https://madmuseum.org/sites/default/files/styles/page_hero/public/2022/03/garmenting%20hero.jpg"
      ),
      Event(
          title="Comedy Play 'Beware of Women!'",
          description="A light comedy about family life and misunderstandings.",
          city="Odesa",
          category="",
          date="2026-03-25",
          price=200.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxZ4AQuBkzlsQsW9hWAoUhHn0MYjK-DLPxgA&s"
      ),
      Event(
          title="Rock Concert 'Energy'",
          description="The biggest performance of the year by a famous Ukrainian rock band.",
          city="Kyiv",
          category="Concert",
          date="2026-05-10",
          price=550.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRixZiqnsTD0fiZMW3xV-OlkIJ6_-I8IBG_eQ&s"
      ),
      Event(
          title="Photo Exhibition 'Nature's Beauty'",
          description="A collection of landscape photos from around the world.",
          city="Lviv",
          category="Exhibition",
          date="2026-04-20",
          price=120.00,
          image_url="https://images.squarespace-cdn.com/content/v1/5f99c58376d5773ac55d35d6/1708915026251-DE13EDM3H6RIGIY1S2EM/Fotografiska_Human+Nature-02%2C24_0119.jpg"
      ),
      Event(
          title="Jazz Night: Blue Notes",
          description="Live performance of modern and classic jazz standards.",
          city="Kyiv",
          category="Concert",
          date="2026-06-05",
          price=400.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRnBBCT1OdzCNIinP5050xKaZOn_Esh45lXPw&s"
      ),
      Event(
          title="Historical Artifacts Exposition",
          description="A collection of ancient artifacts from the Scythian period.",
          city="Lviv",
          category="Exhibition",
          date="2026-06-15",
          price=180.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_niv7rwlaBzc5cEcO7mLlWi5XUdlB8Cx4mw&s"
      ),
      Event(
          title="Stand-Up Comedy Marathon",
          description="The best Ukrainian comedians for a night of laughter.",
          city="Odesa",
          category="Performance",
          date="2026-05-20",
          price=250.00,
          image_url="https://i.ytimg.com/vi/x23Qw2lpy0s/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLDFqyzGH_lPlWvDj8F2PyGGRSyZpw"
      ),
      Event(
          title="Electronic Music Festival",
          description="Outdoor festival featuring top DJs and light shows.",
          city="Kyiv",
          category="Concert",
          date="2026-07-01",
          price=700.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7126ywlN-luCdt4nYeS2ZZbOIPmvu3B5MtA&s"
      ),
      Event(
          title="Photo Exhibition 'Urban Decay'",
          description="Exploring abandoned places and the beauty of ruin.",
          city="Lviv",
          category="Exhibition",
          date="2026-07-10",
          price=100.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTThEdxgLqXPI7f_eyXPj7Sd7Xa9LRGym8VqA&s"
      ),
      Event(
          title="Children's Puppet Show",
          description="A magical show for the whole family.",
          city="Odesa",
          category="Performance",
          date="2026-04-30",
          price=120.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzQKTg7k3PmaUP5I7siztDgelNm0LyHMpjzA&s"
      ),
      Event(
          title="Folk Music Ensemble",
          description="Traditional Ukrainian melodies and modern arrangements.",
          city="Kyiv",
          category="Concert",
          date="2026-08-15",
          price=300.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThJFZZ5mhqC063X2qGxbq_EsN8LGf8jDgVlA&s"
      ),
      Event(
          title="Sculpture Garden Display",
          description="Outdoor exhibition of contemporary metal sculptures.",
          city="Lviv",
          category="Exhibition",
          date="2026-08-01",
          price=200.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRFeGehP544kXIalOsLEpu4v5YYrz6gsIA1DA&s"
      ),
      Event(
          title="Tragedy Play: Hamlet",
          description="Classic Shakespearian play performed by the local theatre.",
          city="Kyiv",
          category="Performance",
          date="2026-09-05",
          price=380.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAEntLKvsed9pp_pS18dmKuRtpfp20XEZozg&s"
      ),
      Event(
          title="Indie Rock Showcase",
          description="New bands showcasing their original music.",
          city="Odesa",
          category="Concert",
          date="2026-09-20",
          price=280.00,
          image_url="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRABAJoKYpm02PaIC8Xk1GhUCO8u5_5LpxAmw&s"
      )
    ]
    db.session.add_all(events)

    # 2. Створення Тестових Користувачів (Users)
    users = [
      # User1 prefers Concerts and Performances
      User(username="User1", preferences="Concert,Performance"),
      # User2 prefers Exhibitions
      User(username="User2", preferences="Exhibition"),
      # User3 has no set preferences yet
      User(username="User3", preferences=""),
    ]
    db.session.add_all(users)

    db.session.commit()
    print("Database initialized with English test data.")


if __name__ == '__main__':
  # Створимо базовий контекст Flask для роботи з БД
  from app import app

  initialize_database()