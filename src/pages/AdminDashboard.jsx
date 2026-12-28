import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import BorrowTable from '../components/BorrowTable.jsx'

const emptyBook = {
  title: '', author: '', isbn: '', category: '', totalCopies: 1, saleCopies: 0, purchasePrice: 0,
}
const fields = ['title', 'author', 'isbn']
const money = (amount) => `Rs ${Number(amount).toFixed(2)}`

export default function AdminDashboard() {
  const [data, setData] = useState({ stats: {}, books: [], borrows: [], messages: [], purchases: [] })
  const [form, setForm] = useState(emptyBook)
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const [approvingId, setApprovingId] = useState(null)

  const load = useCallback(async () => {
    const paths = ['/admin/stats', '/books', '/admin/borrows', '/admin/messages', '/admin/purchases']
    const labels = ['dashboard statistics', 'book list', 'borrowed books', 'contact messages', 'purchase orders']
    const results = await Promise.allSettled(paths.map((path) => api(path)))
    const keys = ['stats', 'books', 'borrows', 'messages', 'purchases']
    const updates = {}
    const failures = []

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        updates[keys[index]] = result.value
      } else {
        const reason = result.reason instanceof Error ? result.reason.message : 'Request failed'
        failures.push(`${labels[index]}: ${reason}`)
      }
    })
    setData((current) => ({ ...current, ...updates }))
    setError(failures.join(' · '))
  }, [])
  useEffect(() => { load() }, [load])

  async function run(action) {
    try {
      setError('')
      await action()
      await load()
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function approveReturn(id) {
    setError('')
    setApprovingId(id)
    try {
      await api(`/admin/borrows/${id}/return`, { method: 'PUT' })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setApprovingId(null)
    }
  }

  function reset() {
    setForm(emptyBook)
    setEditId(null)
  }

  async function save(e) {
    e.preventDefault()
    const ok = await run(() => api(editId ? `/admin/books/${editId}` : '/admin/books', {
      method: editId ? 'PUT' : 'POST',
      body: {
        ...form,
        totalCopies: Number(form.totalCopies),
        saleCopies: Number(form.saleCopies),
        purchasePrice: Number(form.purchasePrice),
      },
    }))
    if (ok) reset()
  }

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const { stats, books, borrows, messages, purchases } = data
  const cards = [
    ['Books', stats.totalBooks], ['Available copies', stats.availableCopies],
    ['Copies for sale', books.reduce((total, book) => total + (book.saleCopies || 0), 0)],
    ['Borrowed', stats.borrowedBooks], ['Overdue', stats.overdueBooks], ['Customers', stats.customers],
  ]

  return (
    <>
      <h1>Admin Dashboard</h1>
      <button onClick={load}>Refresh</button>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {cards.map(([label, value]) => (
          <div className="card" key={label}><h2>{value ?? '-'}</h2><p>{label}</p></div>
        ))}
      </div>

      <h2>Borrowed books and return requests</h2>
      <p className="form-hint">Approve a customer's return request after the book has been received.</p>
      <BorrowTable records={borrows} onApproveReturn={approveReturn} busyRecordId={approvingId} />

      <h2>{editId ? 'Edit book' : 'Add book'}</h2>
      <form className="stack" onSubmit={save}>
        {fields.map((f) => (
          <input key={f} name={f} placeholder={f} value={form[f]} onChange={change} required />
        ))}
        <label>Genre
          <input name="category" placeholder="e.g. Fantasy, Mystery, Science" value={form.category} onChange={change} required />
        </label>
        <label>Total copies
          <input type="number" name="totalCopies" min="0" value={form.totalCopies} onChange={change} required />
        </label>
        <label>Copies available for purchase
          <input type="number" name="saleCopies" min="0" value={form.saleCopies} onChange={change} required />
        </label>
        <label>Sale price (Rs)
          <input type="number" name="purchasePrice" min="0" step="0.01"
            value={form.purchasePrice} onChange={change} required />
        </label>
        <button>{editId ? 'Update' : 'Add'}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      <h2>All books</h2>
      <table>
        <thead><tr><th>Title</th><th>Author</th><th>Genre</th><th>Loan copies</th><th>Sale copies</th><th>Price</th><th>Actions</th></tr></thead>
        <tbody>
          {books.map((b) => (
            <tr key={b.id}>
              <td>{b.title}</td><td>{b.author}</td><td>{b.category}</td>
              <td>{b.availableCopies} available / {b.totalCopies} total</td><td>{b.saleCopies} available</td>
              <td>{money(b.purchasePrice)}</td>
              <td>
                <button onClick={() => { setEditId(b.id); setForm(b) }}>Edit</button>{' '}
                <button onClick={() => window.confirm('Delete this book?') &&
                  run(() => api(`/admin/books/${b.id}`, { method: 'DELETE' }))}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Demo purchase orders</h2>
      {purchases.length === 0 ? <p>No purchase orders.</p> : purchases.map((order) => (
        <article className="card purchase-order" key={order.id}>
          <h3>Order #{order.id} · {order.customer} · {new Date(order.createdAt).toLocaleString()}</h3>
          <p>{order.items.map((item) => `${item.title} × ${item.quantity}`).join(', ')}</p>
          <strong>Total: {money(order.total)}</strong>
        </article>
      ))}

      <h2>Contact messages</h2>
      {messages.map((m) => (
        <div className="card" key={m.id}><strong>{m.name}</strong> ({m.email})<p>{m.message}</p></div>
      ))}
      {messages.length === 0 && <p>No messages.</p>}
    </>
  )
}
