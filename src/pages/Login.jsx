import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

export default function Login({ admin = false, onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    try {
      onLogin(await api(admin ? '/auth/admin/login' : '/auth/login', { method: 'POST', body: form }))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <h1>{admin ? 'Admin Login' : 'Customer Login'}</h1>
      {error && <p className="error">{error}</p>}
      <form className="stack" onSubmit={submit}>
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required />
        <button>Log in</button>
      </form>
      {!admin && <p>New here? <Link to="/register">Create an account</Link></p>}
    </>
  )
}
