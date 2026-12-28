import { useEffect, useState } from 'react'
import { api } from '../api.js'
import BorrowTable from '../components/BorrowTable.jsx'

const money = (amount) => `Rs ${Number(amount).toFixed(2)}`

export default function MyBooks() {
  const [records, setRecords] = useState([])
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [requestingId, setRequestingId] = useState(null)

  useEffect(() => {
    api('/borrows/mine').then(setRecords).catch((e) => setError(e.message))
    api('/purchases/mine').then(setOrders).catch((e) => setError(e.message))
  }, [])

  async function requestReturn(recordId) {
    setError('')
    setRequestingId(recordId)
    try {
      const updated = await api(`/borrows/${recordId}/return-request`, { method: 'PUT' })
      setRecords((current) => current.map((record) => record.id === recordId ? updated : record))
    } catch (e) {
      setError(e.message)
    } finally {
      setRequestingId(null)
    }
  }

  return (
    <>
      <header className="page-intro catalog-intro">
        <div>
          <p className="eyebrow">Your reading account</p>
          <h1>My Books</h1>
          <p>Keep track of loans and your demo purchase orders in one place.</p>
        </div>
        <img src="/images/reading-shelves.svg" alt="" className="page-art account-art" />
      </header>
      {error && <p className="error">{error}</p>}
      <h2>Books on loan</h2>
      <p className="form-hint">Request a return when you bring the book back. The loan closes after an admin approves it.</p>
      <BorrowTable records={records} onRequestReturn={requestReturn} busyRecordId={requestingId} />
      <h2>Demo purchase orders</h2>
      {orders.length === 0 ? <p>No purchase orders yet.</p> : orders.map((order) => (
        <article className="card purchase-order" key={order.id}>
          <h3>Order #{order.id} · {new Date(order.createdAt).toLocaleDateString()}</h3>
          <ul>
            {order.items.map((item) => (
              <li key={item.bookId}>{item.title} × {item.quantity} — {money(item.lineTotal)}</li>
            ))}
          </ul>
          <strong>Total: {money(order.total)}</strong>
          <p className="form-hint">Demo order only; no payment was charged.</p>
        </article>
      ))}
    </>
  )
}
