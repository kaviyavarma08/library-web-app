import { useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { getUser } from './api.js'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Books from './pages/Books.jsx'
import BookDetails from './pages/BookDetails.jsx'
import MyBooks from './pages/MyBooks.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'

export default function App() {
  const [user, setUser] = useState(getUser)
  const navigate = useNavigate()

  function onLogin(data) {
    localStorage.setItem('user', JSON.stringify(data))
    setUser(data)
    navigate(data.role === 'ADMIN' ? '/admin' : '/books')
  }

  function logout() {
    localStorage.removeItem('user')
    setUser(null)
    navigate('/')
  }

  // Hides pages in the browser; the backend enforces the real permissions
  const only = (role, page) => (user?.role === role ? page : <Navigate to="/login" replace />)

  return (
    <>
      <nav aria-label="Main navigation">
        <strong>City Library</strong>
        <Link to="/">Home</Link>
        <Link to="/books">Books</Link>
        <Link to="/about">About Us</Link>
        <Link to="/contact">Contact Us</Link>
        {user?.role === 'CUSTOMER' && <Link to="/my-books">My Books</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin">Dashboard</Link>}
        <span className="right">
          {user ? (
            <button onClick={logout}>Log out ({user.name})</button>
          ) : (
            <>
              <Link to="/login">Login</Link> <Link to="/admin/login">Admin</Link>
            </>
          )}
        </span>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/books" element={<Books user={user} />} />
          <Route path="/books/:id" element={<BookDetails user={user} />} />
          <Route path="/login" element={<Login key="customer" onLogin={onLogin} />} />
          <Route path="/admin/login" element={<Login key="admin" admin onLogin={onLogin} />} />
          <Route path="/register" element={<Register onLogin={onLogin} />} />
          <Route path="/my-books" element={only('CUSTOMER', <MyBooks />)} />
          <Route path="/admin" element={only('ADMIN', <AdminDashboard />)} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  )
}
