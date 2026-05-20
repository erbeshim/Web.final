import { useState, useEffect } from 'react'

function App() {
 
  const [movies, setMovies] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  

  const [page, setPage] = useState('main') 
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('currentUser')) || null)
  

  const [adminPass, setAdminPass] = useState('')
  const [isAdminAuth, setIsAdminAuth] = useState(false)
  const [banId, setBanId] = useState('')
  const [banTitle, setBanTitle] = useState('')
  const [bannedList, setBannedList] = useState(JSON.parse(localStorage.getItem('bannedMovies')) || [])
  const [ratings, setRatings] = useState(JSON.parse(localStorage.getItem('movieRatings')) || {})

  const API_KEY = '1b61b31fd81cbb32deb4c2f0b14a6099'

  
  useEffect(() => {
    let url = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=ru-RU&page=1`
    if (selectedGenre) {
      url = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&language=ru-RU&with_genres=${selectedGenre}`
    }
    
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setMovies(data.results || [])
      })
      .catch(err => console.log('Блин,  апишка упала:', err))
  }, [selectedGenre])

 
  const handleSearch = () => {
    if (!searchQuery) return
    fetch(`https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&language=ru-RU&query=${searchQuery}`)
      .then(res => res.json())
      .then(data => {
        setMovies(data.results || [])
      })
  }


  const handleRate = (movieId, score) => {
    const newRatings = { ...ratings, [movieId]: score }
    setRatings(newRatings)
    localStorage.setItem('movieRatings', JSON.stringify(newRatings))
  }


  const handleAuthSubmit = (e) => {
    e.preventDefault()
    let users = JSON.parse(localStorage.getItem('movieUsers')) || []
    
    if (isRegister) {
     
      if (users.some(u => u.email === email)) {
        alert('Такой юзер уже есть!')
        return
      }
      users.push({ email, password })
      localStorage.setItem('movieUsers', JSON.stringify(users))
      localStorage.setItem('currentUser', JSON.stringify({ email }))
      setCurrentUser({ email })
      alert('Ура, зарегались!')
      setPage('main')
    } else {
      
      const found = users.find(u => u.email === email && u.password === password)
      if (found) {
        localStorage.setItem('currentUser', JSON.stringify(found))
        setCurrentUser(found)
        alert('Вошли успешно!')
        setPage('main')
      } else {
        alert('Неправильный логин или пароль, препод не пропустит такое(')
      }
    }
  }


  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setCurrentUser(null)
    setPage('main')
  }

 
  const handleBanMovie = () => {
    if (!banId || !banTitle) {
      alert('Заполни поля')
      return
    }
    const newList = [...bannedList, { id: banId, title: banTitle }]
    setBannedList(newList)
    localStorage.setItem('bannedMovies', JSON.stringify(newList))
    setBanId('')
    setBanTitle('')
  }


  const handleUnban = (id) => {
    const newList = bannedList.filter(m => m.id !== id)
    setBannedList(newList)
    localStorage.setItem('bannedMovies', JSON.stringify(newList))
  }


  const filteredMovies = movies.filter(m => !bannedList.some(b => String(b.id) === String(m.id)))

  return (
    <div>
      {}
      <nav className="navbar">
        <div className="logo"><i className="fas fa-film"></i> MovieSpace</div>
        <ul className="nav-links">
          <li><a href="#" className={page === 'main' ? 'active' : ''} onClick={() => setPage('main')}>Главная</a></li>
          <li><a href="#" className={page === 'about' ? 'active' : ''} onClick={() => setPage('about')}>О нас</a></li>
          {currentUser ? (
            <li><a href="#" onClick={handleLogout}>Выйти ({currentUser.email.split('@')[0]})</a></li>
          ) : (
            <li><a href="#" className={page === 'auth' ? 'active' : ''} onClick={() => setPage('auth')}>Войти</a></li>
          )}
          <li><a href="#" className={page === 'admin' ? 'active' : ''} onClick={() => setPage('admin')}>Админка</a></li>
        </ul>
      </nav>

      {}
      {page === 'main' && (
        <>
          <header className="hero">
            <h1>Найди свой идеальный фильм</h1>
            <p>Тысячи фильмов, рейитинги.</p>
            
            <div className="search-container">
              <input 
                type="text" 
                placeholder="Введите название фильма..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch}><i className="fas fa-search"></i></button>
            </div>

            <div className="filter-container">
              <label>Жанр: </label>
              <select value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)}>
                <option value="">Все жанры</option>
                <option value="28">Боевик</option>
                <option value="35">Комедия</option>
                <option value="18">Драма</option>
                <option value="14">Фэнтези</option>
                <option value="878">Фантастика</option>
                <option value="27">Ужасы</option>
              </select>
            </div>
          </header>

          <main className="container">
            <h2 className="section-title">Популярные фильмы</h2>
            <div className="movies-grid">
              {filteredMovies.length === 0 ? (
                <p style={{ gridColumn: '1/-1', textAlign: 'center' }}>Фильмов нет или их забанили для демонстрации</p>
              ) : (
                filteredMovies.map(movie => {
                  const currentRating = ratings[movie.id] || 0
                  return (
                    <div className="movie-card" key={movie.id}>
                      <img src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Poster'} alt={movie.title} />
                      <div className="movie-info">
                        <h3>{movie.title}</h3>
                        <span className="rating-badge">TMDB: {movie.vote_average}</span>
                        <span style={{ fontSize: '11px', color: '#777' }}>ID: {movie.id}</span>
                        
                        <div className="user-rating-box">
                          <p style={{ fontSize: '12px', color: '#b3b3b3' }}>Твоя оценка:</p>
                          <div className="stars">
                            {[1, 2, 3, 4, 5].map(num => (
                              <span key={num} className="star" onClick={() => handleRate(movie.id, num)}>
                                {num <= currentRating ? '★' : '☆'}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </main>
        </>
      )}

      {}
      {page === 'auth' && (
        <div className="auth-wrapper">
          <div className="auth-card">
            <h2>{isRegister ? 'Регистрация нового студента' : 'Авторизация'}</h2>
            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <label>Email / Логин</label>
                <input type="email" required placeholder="student@vuz.ru" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Пароль</label>
                <input type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <button type="submit" className="btn">{isRegister ? 'Зарегистрироваться' : 'Войти'}</button>
            </form>
            <p className="auth-toggle">
              {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'} {' '}
              <span onClick={() => setIsRegister(!isRegister)}>
                {isRegister ? 'Войти' : 'Создать аккаунт'}
              </span>
            </p>
          </div>
        </div>
      )}

      {}
      {page === 'about' && (
        <div className="container">
          <div className="about-card">
            <h1>О проекте MovieОфигейшенЭрбешимКорпорейшен (на React)</h1>
            <p>Этот проект написан на полноценный React компонент</p>

            <ul>
              <li> Весь интерфейс работает реактивно на хуках useState и useEffect!</li>
              <li> Фильтрация и поиск перерисовываются без перезагрузки страницы.</li>
              <li> Локальное хранилище синхронизируется через стейты.</li>
            </ul>
          </div>
        </div>
      )}

      {}
      {page === 'admin' && (
        <div className="container">
          {!isAdminAuth ? (
            <div className="auth-card" style={{ margin: '40px auto' }}>
              <h2>Вход для Сверхлюдей (Админ)</h2>
              <input 
                type="password" 
                placeholder="Секретный пароль" 
                value={adminPass} 
                onChange={(e) => setAdminPass(e.target.value)}
                style={{ width: '100%', padding: '12px', marginBottom: '15px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '8px' }}
              />
              <button className="btn" onClick={() => adminPass === 'admin123' ? setIsAdminAuth(true) : alert('Пароль неправильный!')}>Войти</button>
            </div>
          ) : (
            <div className="about-card">
              <h2>Панель Модератора (Защищено)</h2>
              <hr style={{ margin: '20px 0', opacity: 0.2 }} />
              
              <div style={{ marginBottom: '30px' }}>
                <h3>Забанить неугодный фильм</h3>
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <input type="text" placeholder="ID фильма" value={banId} onChange={(e) => setBanId(e.target.value)} style={{ flex: 1, padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid #333', color: '#fff', borderRadius: '5px' }} />
                  <input type="text" placeholder="Название" value={banTitle} onChange={(e) => setBanTitle(e.target.value)} style={{ flex: 2, padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid #333', color: '#fff', borderRadius: '5px' }} />
                </div>
                <button className="btn btn-danger" onClick={handleBanMovie} style={{ marginTop: '10px' }}>Отправить в бан</button>
              </div>

              <div>
                <h3>Список забаненных (Черный список)</h3>
                <ul style={{ listStyle: 'none', padding: 0, marginTop: '10px' }}>
                  {bannedList.length === 0 ? <li style={{ color: '#aaa' }}>Тут пусто, все фильмы легальны</li> : (
                    bannedList.map(m => (
                      <li key={m.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'rgba(255,255,255,0.05)', marginBottom: '5px', borderRadius: '5px' }}>
                        <span>[ID: {m.id}] {m.title}</span>
                        <button onClick={() => handleUnban(m.id)} style={{ background: '#00b37e', border: 'none', padding: '3px 10px', color: '#fff', cursor: 'pointer', borderRadius: '3px' }}>Разбанить</button>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <button className="btn" onClick={() => { localStorage.removeItem('movieRatings'); setRatings({}); alert('Оценки стерты!'); }} style={{ background: '#333', marginTop: '20px' }}>Сбросить все оценки юзеров</button>
              <button className="btn" onClick={() => setIsAdminAuth(false)} style={{ background: 'gray', marginTop: '10px' }}>Выйти из админки</button>
            </div>
          )}
        </div>
      )}

      <footer>
        <p> 2026 MovieОфигейшенЭрбешимКорпорейшен. Студент Зарлыков Эрбешим, группа csc-24.</p>
      </footer>
    </div>
  )
}

export default App