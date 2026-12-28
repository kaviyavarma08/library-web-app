import { useState } from 'react'
import { api } from '../api.js'

const empty = { name: '', email: '', message: '' }

export default function Contact() {
  const [form, setForm] = useState(empty)
  const [status, setStatus] = useState(null)
  const [sending, setSending] = useState(false)

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setStatus(null)
  }

  async function submit(e) {
    e.preventDefault()
    setSending(true)
    setStatus(null)
    try {
      await api('/contact', { method: 'POST', body: form })
      setForm(empty)
      setStatus({ type: 'success', message: 'Thank you. Your message has been sent to the library team.' })
    } catch (err) {
      setStatus({ type: 'error', message: `${err.message} Please try again when the service is available.` })
    } finally {
      setSending(false)
    }
  }

  return (
    <section>
      <header className="page-intro">
        <p className="eyebrow">We are listening</p>
        <h1>Contact Us</h1>
        <p>Ask us a question, share feedback, or let us know how we can make your library experience better.</p>
      </header>
      {status && (
        <p className={status.type === 'error' ? 'error' : 'notice'} role={status.type === 'error' ? 'alert' : 'status'}>
          {status.message}
        </p>
      )}
      <div className="contact-layout">
        <form className="stack contact-form panel" onSubmit={submit}>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" autoComplete="name" maxLength="100"
            placeholder="e.g. Alex Reader" value={form.name} onChange={change} required />
          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" maxLength="150"
            placeholder="you@example.com" value={form.email} onChange={change} required />
          <label htmlFor="contact-message">How can we help?</label>
          <textarea id="contact-message" name="message" rows="6" maxLength="2000"
            placeholder="Write your question or feedback here..." value={form.message} onChange={change} required />
          <p className="form-hint">Please keep your message under 2,000 characters.</p>
          <button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send message'}</button>
        </form>
        <aside className="panel contact-info">
          <img src="/images/contact-reading.svg" alt="" className="contact-art" />
          <p className="eyebrow">Your message matters</p>
          <h2>How this works</h2>
          <p>Your message is submitted securely to the library service and saved for the library team to review.</p>
          <p>Please include enough detail for us to understand your question. Do not include passwords or sensitive account information.</p>
          <p>If the service is unavailable, your message stays in the form so you can retry.</p>
        </aside>
      </div>
    </section>
  )
}
