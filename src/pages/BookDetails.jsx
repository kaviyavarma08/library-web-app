import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'

export default function BookDetails({ user }) {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(
    () => api(`/books/${id}`).then(setBook).catch((e) => setStatus(e.message)),
    [id],
  )
  useEffect(() => { load() }, [load])

  async function borrow() {
    setSubmitting(true)
    try {
      const record = await api(`/borrows/${id}`, { method: 'POST' })
      setStatus(`Borrowed. Please return it by ${record.dueDate}.`)
      await load()
    } catch (err) {
      setStatus(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function buy() {
    setSubmitting(true)
    try {
      const order = await api('/purchases', {
        method: 'POST',
        body: { items: [{ bookId: book.id, quantity: 1 }] },
      })
      setStatus(`Demo order #${order.id} recorded for Rs ${Number(order.total).toFixed(2)}. No payment was charged.`)
      await load()
    } catch (err) {
      setStatus(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!book) return <p>{status || 'Loading...'}</p>

  return (
    <section className="book-detail-layout">
      <img src="/images/book-cover.svg" alt="" className="detail-book-cover" />
      <div>
        <p className="eyebrow">{book.category}</p>
        <h1>{book.title}</h1>
        <p>By {book.author}</p>
        <p>ISBN: {book.isbn}</p>
        <dl className="availability-list detail-availability" aria-label="Book availability">
          <div><dt>Available for loan</dt><dd>{book.availableCopies} copies</dd></div>
          <div><dt>Available for purchase</dt><dd>{book.saleCopies} copies</dd></div>
          <div><dt>Purchase price</dt><dd>Rs {Number(book.purchasePrice).toFixed(2)}</dd></div>
        </dl>
        <p className="form-hint">A demo order records your order and updates stock. No payment is charged.</p>
        {status && <p className="notice">{status}</p>}
        {user?.role === 'CUSTOMER' && (
          <div className="book-actions">
            <button onClick={borrow} disabled={book.availableCopies === 0 || submitting}>Borrow for 14 days</button>
            <button className="button-secondary" onClick={buy}
              disabled={book.saleCopies === 0 || book.purchasePrice <= 0 || submitting}>Buy for Rs {Number(book.purchasePrice).toFixed(2)}</button>
          </div>
        )}
        {!user && <p><Link to="/login">Log in</Link> to borrow or buy this book.</p>}
      </div>
    </section>
  )
}
