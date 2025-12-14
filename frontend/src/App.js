import React, { useState, useEffect, useCallback, useRef } from 'react'; // ДОДАНО useRef
import axios from 'axios';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Alert,
  Spinner,
  Form,
  Stack
} from 'react-bootstrap';

// ВКАЖІТЬ URL ВАШОГО БЕКЕНДУ (Flask за замовчуванням працює на 5000)
const API_URL = 'http://127.0.0.1:5000/api';
const CATEGORIES = ['Concert', 'Exhibition', 'Performance']; // Винесені для використання у формі

// --- 1. КОМПОНЕНТ: КАРТКА ЗАХОДУ (EventCard) ---
const EventCard = ({ event, onBook }) => (
    <Card className="shadow-sm h-100">
      <Card.Img
          variant="top"
          src={event.image_url || 'https://via.placeholder.com/400x200?text=Event+Image'}
          style={{ height: '200px', objectFit: 'cover' }}
      />
      <Card.Body className="d-flex flex-column">
        <Card.Title>{event.title}</Card.Title>
        <Card.Subtitle className="mb-2 text-muted">
          {event.city} • {event.date} • {event.category}
        </Card.Subtitle>
        <Card.Text>{event.description.substring(0, 100)}...</Card.Text>

        <div className="mt-auto pt-2">
          <h4 className="text-primary">${event.price.toFixed(2)}</h4>
          <Button
              variant="success"
              onClick={() => onBook(event.id, event.title)}
              className="w-100"
          >
            Book Now
          </Button>
        </div>
      </Card.Body>
    </Card>
);


// --- 2. КОМПОНЕНТ: ГОЛОСОВИЙ ПОМІЧНИК (SpeechRecognitionComponent) ---
const SpeechRecognitionComponent = React.memo(({ onCommand, isActive, onToggleListening }) => {
  const [transcript, setTranscript] = useState('');

  const recognitionRef = useRef(null); // Використовуємо Ref для збереження об'єкта
  const handleOnCommand = useCallback(onCommand, [onCommand]);

  useEffect(() => {
    // Ініціалізація або скидання об'єкта розпізнавання
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return;
    }

    // Скидаємо старий об'єкт, щоб уникнути конфліктів
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onend = null;
      recognitionRef.current.onerror = null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false; // Тільки фінальні результати
    recognition.maxAlternatives = 1;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const current = event.results.length - 1;
      const speechText = event.results[current][0].transcript;
      setTranscript(speechText);
      handleOnCommand(speechText);
    };

    recognition.onend = () => {
      // Автоматичне відновлення прослуховування, якщо isActive, для зменшення лагів
      if (recognitionRef.current && isActive) {
        recognition.start();
      } else {
        onToggleListening(false); // Зупинити, якщо isActive=false
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setTranscript(`Error: ${event.error}`);
      onToggleListening(false);
    };

    recognitionRef.current = recognition;

    // Запускаємо/зупиняємо розпізнавання відповідно до стану isActive
    if (isActive) {
      try {
        recognition.start();
        setTranscript("Listening...");
      } catch(e) {
        // Запобігаємо помилці "already started"
        if (e.name !== 'InvalidStateError') {
          console.error("Recognition start error:", e);
        }
      }
    } else {
      recognition.stop();
      setTranscript("");
    }

    // Cleanup-функція
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
      }
    };
  }, [isActive, handleOnCommand, onToggleListening]);


  if (!recognitionRef.current) {
    return (
        <Alert variant='warning' className="mt-4">
          Web Speech API is not supported in this browser.
        </Alert>
    );
  }

  return (
      <div className="p-3 bg-light rounded shadow-sm text-center mb-4">
        <Button
            variant={isActive ? 'danger' : 'primary'}
            onClick={() => onToggleListening(!isActive)}
        >
          {isActive ? (
              <>
                <Spinner animation="grow" size="sm" /> Voice Active...
              </>
          ) : (
              '🎤 Activate Voice Assistant'
          )}
        </Button>
        <p className="text-muted mt-2 small">
          Status: {isActive ? transcript || "Listening..." : "Click to activate."}
        </p>
      </div>
  );
});


// --- 3. КОМПОНЕНТ: СТОРІНКА РЕЄСТРАЦІЇ (RegistrationPage) ---
const AuthPage = ({ onAuthSuccess }) => {
  const [username, setUsername] = useState('');
  const [selectedPrefs, setSelectedPrefs] = useState([]);
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(false); // НОВЫЙ СТАТУС: Вход или Регистрация

  const handleCheckboxChange = (category) => {
    setSelectedPrefs(prev =>
        prev.includes(category)
            ? prev.filter(c => c !== category)
            : [...prev, category]
    );
  };

  // НОВАЯ ФУНКЦИЯ: Обработка Входа (Login)
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      const response = await axios.post(`${API_URL}/login`, { username });

      onAuthSuccess(response.data.user_id, response.data.username);

    } catch (err) {
      setAuthError(err.response?.data?.message || "Login failed. Server error.");
    } finally {
      setAuthLoading(false);
    }
  };

  // СТАРЫЙ КОД (переименован для ясности): Обработка Регистрации
  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    if (selectedPrefs.length === 0) {
      setAuthError("Please select at least one category.");
      setAuthLoading(false);
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/register`, {
        username: username,
        preferences: selectedPrefs
      });

      onAuthSuccess(response.data.user_id, response.data.username);

    } catch (err) {
      setAuthError(err.response?.data?.message || "Registration failed. Server error.");
    } finally {
      setAuthLoading(false);
    }
  };

  return (
      <Container className="my-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="p-4 shadow">
              <h2 className="text-center text-primary mb-4">
                {isLoginMode ? 'Welcome Back! Log In' : 'Register & Choose Interests'}
              </h2>

              <Form onSubmit={isLoginMode ? handleLogin : handleRegister}>
                <Form.Group className="mb-3">
                  <Form.Label>Enter Username:</Form.Label>
                  <Form.Control
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                  />
                </Form.Group>

                {/* Чекбоксы только для Регистрации */}
                {!isLoginMode && (
                    <Form.Group className="mb-4">
                      <Form.Label className="fw-bold">What kind of events interest you? (Select all that apply)</Form.Label>
                      {CATEGORIES.map(cat => (
                          <Form.Check
                              key={cat}
                              type="checkbox"
                              label={cat}
                              checked={selectedPrefs.includes(cat)}
                              onChange={() => handleCheckboxChange(cat)}
                          />
                      ))}
                    </Form.Group>
                )}

                {authError && <Alert variant="danger">{authError}</Alert>}

                <Button variant="primary" type="submit" className="w-100" disabled={authLoading}>
                  {authLoading ? <Spinner animation="border" size="sm" />
                      : isLoginMode ? 'Log In' : 'Register & View Events'}
                </Button>
              </Form>

              {/* Кнопка переключения режимов */}
              <div className="mt-3 text-center">
                <Button
                    variant="link"
                    onClick={() => {
                      setIsLoginMode(prev => !prev);
                      setAuthError(null); // Сброс ошибок при переключении
                    }}
                >
                  {isLoginMode ? "Don't have an account? Register" : "Already registered? Log In"}
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </Container>
  );
};


// --- 4. ГОЛОВНА ФУНКЦІЯ: APP ---
function App() {
  const [isRegistered, setIsRegistered] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [username, setUsername] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');
  const [allEventsCache, setAllEventsCache] = useState([]);

  // НОВИЙ СТАН: Управління активністю голосового помічника
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  // НОВИЙ СТАН: Режим відображення (true = рекомендації, false = всі заходи)
  const [isRecommendationMode, setIsRecommendationMode] = useState(true);

  // ФУНКЦІЯ: Збереження успішної реєстрації та перехід
  const handleRegistrationSuccess = (userId, newUsername) => {
    setCurrentUserId(userId);
    setUsername(newUsername);
    setIsRegistered(true);
    // Після реєстрації почнеться завантаження даних
  };

  const handleAuthSuccess = (userId, newUsername) => {
    setCurrentUserId(userId);
    setUsername(newUsername);
    setIsRegistered(true);
    setMessage(`Welcome, ${newUsername}!`);
    // После авторизации начнется загрузка данных
  };

  // ФУНКЦІЯ: Завантаження даних з бекенду
  const fetchRecommendations = async (id, mode = 'recommendations') => {
    setLoading(true);
    setError(null);
    setMessage('');

    let url = id ? `${API_URL}/recommendations/${id}` : `${API_URL}/events`;

    try {
      // Якщо ми вже маємо всі події в кеші та перемикаємося на режим "Всі",
      // ми можемо не робити запит, але для надійності краще робити запит до бекенду.

      const response = await axios.get(url);

      let data = response.data;
      if (id && response.data.recommendations) {
        data = response.data.recommendations;
      }

      // Кешуємо всі події, коли завантажуємо їх вперше
      if (mode === 'all' && !allEventsCache.length) {
        setAllEventsCache(data);
      }

      setRecommendations(data || []);
    } catch (err) {
      console.error("Error fetching events:", err);
      setError("Failed to load events. Check if the backend server is running.");
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  // ФУНКЦІЯ: Імітація бронювання
  const handleBook = async (eventId, title) => {
    setMessage(`Attempting to book tickets for: ${title}...`);
    try {
      const response = await axios.post(`${API_URL}/book`, {
        event_id: eventId,
        user_id: currentUserId, // Використовуємо ID поточного користувача
        quantity: 1
      });
      setMessage(`✅ Success! ${response.data.message} Total: $${response.data.total_price.toFixed(2)}`);
    } catch (err) {
      setMessage(`❌ Booking failed: ${err.response?.data?.message || 'Server error'}`);
    }
  };

  const handleVoiceCommand = (command) => {
    const lowerCommand = command.toLowerCase().trim();

    // Щоб голосовий помічник не реагував на фонові шуми, додамо мінімальну довжину
    if (lowerCommand.length < 3) {
      setMessage(`Received noise or too short command: "${command}"`);
      return;
    }

    // --------------------------------------------------
    // 1. КОМАНДИ-ПЕРЕМИКАЧІ РЕЖИМІВ
    // --------------------------------------------------
    if (lowerCommand.includes('show all') || lowerCommand.includes('all events')) {
      setIsRecommendationMode(false);
      setMessage('Voice command: Switched to ALL EVENTS mode.');
      return;
    }
    if (lowerCommand.includes('show my recommendations') || lowerCommand.includes('my events') || lowerCommand.includes('my profile')) {
      setIsRecommendationMode(true);
      setMessage('Voice command: Switched to MY RECOMMENDATIONS mode.');
      return;
    }

    // --------------------------------------------------
    // 2. ПОШУК ЗА НАЗВОЮ (Name Search)
    // --------------------------------------------------
    // Шукаємо у ВЕСЬОМУ кеші, щоб знайти за назвою, навіть якщо режим "Мої"
    const eventMatch = allEventsCache.find(event =>
        event.title.toLowerCase().includes(lowerCommand)
    );

    if (eventMatch) {
      // Якщо знайдено івент за назвою, відображаємо тільки його
      setRecommendations([eventMatch]);
      setMessage(`✅ Found event by voice: ${eventMatch.title}. Use 'Book it' to buy a ticket.`);
      return;
    }

    // --------------------------------------------------
    // 3. ФІЛЬТРАЦІЯ ЗА КАТЕГОРІЄЮ (Category Search)
    // --------------------------------------------------
    // Перевіряємо, чи команда містить одну з наших категорій
    const categoryMatch = CATEGORIES.find(cat => lowerCommand.includes(cat.toLowerCase()));

    if (categoryMatch) {
      // Фільтруємо з кешу всіх подій
      const filtered = allEventsCache.filter(event =>
          event.category.toLowerCase() === categoryMatch.toLowerCase()
      );

      // Відображаємо результат і автоматично переходимо в режим "Всі Заходи"
      setRecommendations(filtered);
      setIsRecommendationMode(false);
      setMessage(`✅ Voice command: Showing all events in category "${categoryMatch}".`);
      return;
    }

    // --------------------------------------------------
    // 4. КОМАНДА БРОНЮВАННЯ (Book it)
    // --------------------------------------------------
    if (lowerCommand.includes('book it') || lowerCommand.includes('buy ticket')) {
      // Якщо в результаті пошуку залишився лише один захід, бронюємо його
      if (recommendations.length === 1) {
        handleBook(recommendations[0].id, recommendations[0].title);
        return;
      }
      setMessage('Please first find an event by name (e.g., "Rock Concert") and then say "Book it".');
      return;
    }

    // --------------------------------------------------
    // 5. НЕРОЗПІЗНАНА КОМАНДА
    // --------------------------------------------------
    setMessage(`❌ Voice command "${command}" not recognized. Try: "Show all", "Rock Concert", or "Exhibition".`);
  };

  const handleLogout = () => {
    setIsRegistered(false);
    setCurrentUserId(null);
    setUsername(null);
    setRecommendations([]);
    setMessage('You have been successfully logged out.');
  };

  const handleCategoryFilter = (e) => {
    const selectedCategory = e.target.value;
    if (selectedCategory === 'all') {
      handleResetFilters(); // Сброс, если выбрано "Все категории"
      return;
    }

    // Фильтруем из кеша всех событий
    const filtered = allEventsCache.filter(event =>
        event.category === selectedCategory
    );

    setRecommendations(filtered);
    setIsRecommendationMode(false); // При ручной фильтрации переключаем на режим "Все"
    setMessage(`Showing events in category: ${selectedCategory}.`);
  };

  // НОВАЯ ФУНКЦИЯ: Сброс всех фильтров
  const handleResetFilters = () => {
    // Возвращаемся в режим рекомендаций, если пользователь зарегистрирован
    if (currentUserId) {
      setIsRecommendationMode(true);
    } else {
      // Если пользователь вышел, но мы показываем "Все", возвращаем весь кеш
      setRecommendations(allEventsCache);
      setIsRecommendationMode(false);
    }
    setMessage('Filters successfully reset.');
  };


  useEffect(() => {
    if (isRegistered) {
      if (isRecommendationMode) {
        fetchRecommendations(currentUserId);
      } else {
        // Якщо перемикаємось на "Всі", але кеш порожній, робимо запит до бекенду
        if (allEventsCache.length === 0) {
          fetchRecommendations(null, 'all');
        } else {
          // Якщо кеш є, використовуємо його (щоб не робити зайвих запитів)
          setRecommendations(allEventsCache);
        }
      }
    }
    // Завантажуємо всі події в кеш при першому запуску
    if (!allEventsCache.length) {
      fetchRecommendations(null, 'all');
    }
  }, [currentUserId, isRegistered, isRecommendationMode]);

// --- РЕНДЕРИНГ ---
  if (!isRegistered) {
    // Передаем нашу универсальную функцию авторизации
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  // Якщо isRegistered = true, відображаємо сторінку заходів
  return (
      <Container className="my-5">
        <h1 className="text-center text-primary mb-5">
          Creative Events Recommendation System (Welcome, {username}!)
        </h1>

        <Row>
          <Col lg={4} className="mb-4">
            <Card className="p-3 shadow-lg border-secondary">
              <h5 className="mb-3 text-secondary">Control Panel</h5>

              {/* --- БЛОК 1: КНОПКА ВЫХОДА --- */}
              <div className="d-grid gap-2 mb-4">
                <Button
                    variant='danger'
                    onClick={handleLogout}
                    className="fw-bold"
                >
                  <i className="bi bi-box-arrow-right me-2"></i> Exit
                </Button>
              </div>

              <hr />

              {/* --- БЛОК 2: ФИЛЬТРЫ И СБРОС --- */}
              <h6 className="mb-3 text-secondary">Filters</h6>

              <Form.Group className="mb-3">
                <Form.Label>Filter by Category:</Form.Label>
                <Form.Select onChange={handleCategoryFilter}>
                  <option value="all">-- All Categories --</option>
                  {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                  ))}
                </Form.Select>
              </Form.Group>

              <div className="d-grid gap-2 mb-4">
                <Button
                    variant={isRecommendationMode ? 'info' : 'outline-info'}
                    onClick={() => setIsRecommendationMode(true)}
                    className="fw-bold"
                >
                  Recommendation
                </Button>
                <Button
                    variant={!isRecommendationMode ? 'secondary' : 'outline-secondary'}
                    onClick={() => setIsRecommendationMode(false)}
                >
                  All Events
                </Button>
                <Button
                    variant='outline-dark'
                    onClick={handleResetFilters}
                    className="mt-2"
                >
                  Reset Filters
                </Button>
              </div>

              <hr />

              {/* --- БЛОК 3: ГОЛОСОВОЙ АССИСТЕНТ --- */}
              <h6 className="mb-3 text-secondary">Voice Assistant</h6>

              {/* Компонент голосового интерфейса */}
              <SpeechRecognitionComponent
                  onCommand={handleVoiceCommand}
                  isActive={isVoiceActive}
                  onToggleListening={setIsVoiceActive}
              />

              <Alert variant="info" className="mt-3">
                Try: "Show me **Concerts**" or "**Rock Concert**".
              </Alert>
            </Card>
          </Col>

          <Col lg={8}>
            {/* Секція повідомлень */}
            {message && (
                <Alert variant={message.startsWith('✅') ? 'success' : 'danger'} className="mb-4">
                  {message}
                </Alert>
            )}

            {/* Завантаження та Помилки */}
            {loading && (
                <div className="text-center my-5">
                  <Spinner animation="border" role="status" variant="primary">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                </div>
            )}
            {error && (
                <Alert variant='danger' className="mb-4">
                  {error}
                </Alert>
            )}

            {/* Виведення Рекомендацій */}
            <h2 className="mb-4 border-bottom pb-2 text-dark">
              {isRecommendationMode ? `Recommended Events for ${username}` : 'All Available Events'}
              <span className="badge bg-light text-secondary ms-2">{recommendations.length} total</span>
            </h2>

            <Row xs={1} md={2} lg={3} className="g-4"> {/* Змінили xs=1 на md=2, lg=3 для кращого відображення */}
              {recommendations.length > 0 ? (
                  recommendations.map(event => (
                      <Col key={event.id}>
                        <EventCard event={event} onBook={handleBook} />
                      </Col>
                  ))
              ) : (
                  !loading && <p className="text-muted ms-3">No events found based on current filter or preferences.</p>
              )}
            </Row>
          </Col>
        </Row>
      </Container>
  );
}

export default App;