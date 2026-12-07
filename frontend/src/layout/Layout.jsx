import { useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import '../styles.css'

export default function Layout({ user, setUser }) {
  const dialog = useRef(null)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function openLogin() {
    setEmail('')
    setPassword('')
    setError('')
    dialog.current.showModal()
  }

  function closeLogin() {
    dialog.current.close()
    setPassword('')
    setError('')
  }

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const loggedUser = await api.login(email, password)
      if (loggedUser.role !== 'Admin' && loggedUser.role !== 'Member') {
        throw new Error('Invalid user role.')
      }
      setUser(loggedUser)
      closeLogin()
      navigate(loggedUser.role === 'Admin' ? '/admin' : '/account')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="top-strip">
          <div className="site-width">Library Management System</div>
        </div>
        <div className="site-width header-inner">
          <NavLink to="/" className="brand" aria-label="Library home">
            <span className="brand-mark" aria-hidden="true">L</span>
            <span>LIBRARY</span>
          </NavLink>
          <nav className="site-nav" aria-label="Main navigation">
            <NavLink to="/" end>Catalog</NavLink>
            {user?.role === 'Member' && <NavLink to="/account">My Account</NavLink>}
            {user?.role === 'Admin' && <NavLink to="/admin">Administration</NavLink>}
          </nav>
          <div className="header-actions">
            {user && <span className="reader-name">{user.name}</span>}
            <button type="button" onClick={openLogin}>{user ? 'Switch user' : 'Log in'}</button>
          </div>
        </div>
      </header>

      <main className="site-width main-content">
        <Outlet />
      </main>

      <footer className="site-width site-footer">Library Management System · Academic project</footer>

      <dialog ref={dialog} className="login-dialog" aria-labelledby="login-title"
        onCancel={event => { if (saving) event.preventDefault() }}
        onClose={() => { setPassword(''); setError('') }}>
        <div className="dialog-heading">
          <h2 id="login-title">Log in to your library</h2>
          <button type="button" className="secondary" onClick={closeLogin} disabled={saving} aria-label="Close login">×</button>
        </div>
        <p className="muted">Enter your library account credentials.</p>
        <form onSubmit={handleLogin}>
          <div>
            <label htmlFor="login-email">Email</label>
            <input id="login-email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required disabled={saving} />
          </div>
          <div>
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required disabled={saving} />
          </div>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={saving}>{saving ? 'Logging in...' : 'Log in'}</button>
        </form>
      </dialog>
    </>
  )
}
