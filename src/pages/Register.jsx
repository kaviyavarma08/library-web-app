import { useState } from 'react'
import { api } from '../api.js'

export default function Register({ onLogin }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    try {
      onLogin(await api('/auth/register', { method: 'POST', body: form }))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <h1>Register</h1>
      {error && <p className="error">{error}</p>}
      <form className="stack" onSubmit={submit}>
        <input name="name" placeholder="Name" value={form.name} onChange={change} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input name="password" type="password" minLength="6" placeholder="Password (6+ characters)"
          value={form.password} onChange={change} required />
        <button>Create account</button>
      </form>
    </>
  )
}
