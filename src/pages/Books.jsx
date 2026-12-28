import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

const money = (amount) => `Rs ${Number(amount).toFixed(2)}`

export default function Books({ user }) {
  const [books, setBooks] = useState([])
  const [knownBooks, setKnownBooks] = useState({})
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('All genres')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loanSelection, setLoanSelection] = useState([])
  const [purchaseSelection, setPurchaseSelection] = useState([])
  const [activeLoans, setActiveLoans] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const loanCopies = books.reduce((total, book) => total + book.availableCopies, 0)
  const saleCopies = books.reduce((total, book) => total + book.saleCopies, 0)
  const genres = useMemo(() => ['All genres', ...new Set(books.map((book) => book.category))], [books])
  const visibleBooks = genre === 'All genres' ? books : books.filter((book) => book.category === genre)
  const purchaseTotal = purchaseSelection.reduce((sum, id) => {
    const book = knownBooks[id]
    return sum + (book ? Number(book.purchasePrice) : 0)
  }, 0)
  const remainingLoanSlots = Math.max(0, 3 - activeLoans)

  async function loadBooks() {
    const result = await api(`/books?q=${encodeURIComponent(q)}`)
    setBooks(result)
    setKnownBooks((current) => ({
      ...current,
      ...Object.fromEntries(result.map((book) => [book.id, book])),
    }))
    setError('')
  }

  useEffect(() => {
    let current = true
    api(`/books?q=${encodeURIComponent(q)}`)
      .then((data) => {
        if (current) {
          setBooks(data)
          setKnownBooks((known) => ({
            ...known,
            ...Object.fromEntries(data.map((book) => [book.id, book])),
          }))
          setError('')
        }
      })
      .catch((err) => { if (current) setError(err.message) })
    return () => { current = false }
  }, [q])

  useEffect(() => {
    if (user?.role !== 'CUSTOMER') return
    api('/borrows/mine')
      .then((records) => setActiveLoans(records.filter((record) => !record.returnDate).length))
      .catch((err) => setError(err.message))
  }, [user])

  function toggleSelection(id, selection, setSelection, maximum) {
    setNotice('')
    if (selection.includes(id)) {
      setSelection(selection.filter((selectedId) => selectedId !== id))
    } else if (selection.length < maximum) {
      setSelection([...selection, id])
    } else {
      setNotice(`You can select up to ${maximum} books for this order.`)
    }
  }

  async function borrowSelected() {
    setSubmitting(true)
    setNotice('')
    try {
      const records = await api('/borrows', {
        method: 'POST',
        body: { bookIds: loanSelection },
      })
      setLoanSelection([])
      setActiveLoans((count) => count + records.length)
      setNotice(`Loan confirmed for ${records.length} ${records.length === 1 ? 'book' : 'books'}. Please return by ${records[0].dueDate}.`)
      await loadBooks()
    } catch (err) {
      setNotice(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function buySelected() {
    setSubmitting(true)
    setNotice('')
    try {
      const order = await api('/purchases', {
        method: 'POST',
        body: { items: purchaseSelection.map((bookId) => ({ bookId, quantity: 1 })) },
      })
      setPurchaseSelection([])
      setNotice(`Demo order #${order.id} recorded for ${money(order.total)}. No payment was charged.`)
      await loadBooks()
    } catch (err) {
      setNotice(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <header className="page-intro catalog-intro">
        <div>
          <p className="eyebrow">Explore the collection</p>
          <h1>Books for every kind of reader</h1>
          <p>Choose books to borrow for 14 days or add available copies to a demo purchase order.</p>
        </div>
        <img src="/images/reading-shelves.svg" alt="" className="page-art catalog-art" />
      </header>
      <div className="catalog-controls">
        <label htmlFor="book-search">Search the catalog</label>
        <input id="book-search" placeholder="Search title, author, genre or ISBN" value={q}
          onChange={(e) => setQ(e.target.value)} />
        <label htmlFor="genre-filter">Filter by genre</label>
        <select id="genre-filter" value={genre} onChange={(e) => setGenre(e.target.value)}>
          {genres.map((value) => <option key={value}>{value}</option>)}
        </select>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}
      {!error && (
        <div className="catalog-summary" aria-live="polite">
          <div><strong>{books.length}</strong><span>titles found</span></div>
          <div><strong>{loanCopies}</strong><span>copies available for loan</span></div>
          <div><strong>{saleCopies}</strong><span>copies available to buy</span></div>
        </div>
      )}
      {!error && visibleBooks.length === 0 && <p className="empty-state">No books match your search. Try another title, author, or genre.</p>}
      <div className="grid book-grid">
        {visibleBooks.map((book) => (
          <article className="card book-card" key={book.id}>
            <img className="book-cover-img" src="/images/book-cover.svg" alt="" />
            <span className="genre-tag">{book.category}</span>
            <h2>{book.title}</h2>
            <p className="book-author">by {book.author}</p>
            <dl className="availability-list">
              <div><dt>For loan</dt><dd>{book.availableCopies} available</dd></div>
              <div><dt>For purchase</dt><dd>{book.saleCopies} available</dd></div>
              <div><dt>Price</dt><dd>{money(book.purchasePrice)}</dd></div>
            </dl>
            <div className="book-actions">
              <Link to={`/books/${book.id}`}>Details</Link>
              {user?.role === 'CUSTOMER' ? (
                <>
                  <button type="button" className="button-secondary"
                    disabled={!loanSelection.includes(book.id)
                      && (book.availableCopies === 0 || remainingLoanSlots === 0)}
                    onClick={() => toggleSelection(book.id, loanSelection, setLoanSelection, remainingLoanSlots)}>
                    {loanSelection.includes(book.id) ? 'Remove loan' : 'Add loan'}
                  </button>
                  <button type="button" className="button-secondary"
                    disabled={!purchaseSelection.includes(book.id)
                      && (book.saleCopies === 0 || book.purchasePrice <= 0)}
                    onClick={() => toggleSelection(book.id, purchaseSelection, setPurchaseSelection, 3)}>
                    {purchaseSelection.includes(book.id) ? 'Remove from buy' : 'Add to buy'}
                  </button>
                </>
              ) : !user ? (
                <Link to="/login">Log in to borrow or buy</Link>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      {user?.role === 'CUSTOMER' && (loanSelection.length > 0 || purchaseSelection.length > 0) && (
        <aside className="catalog-cart panel" aria-label="Selected books">
          <div>
            <h2>Your selections</h2>
            <p>{loanSelection.length} loan {loanSelection.length === 1 ? 'book' : 'books'} selected ({remainingLoanSlots} loan {remainingLoanSlots === 1 ? 'slot' : 'slots'} remaining).</p>
            <p>{purchaseSelection.length} purchase {purchaseSelection.length === 1 ? 'book' : 'books'} selected · total {money(purchaseTotal)}</p>
            <p className="form-hint">Demo orders record the order and update stock; no payment is charged.</p>
          </div>
          <div className="cart-actions">
            {loanSelection.length > 0 && <button disabled={submitting} onClick={borrowSelected}>Borrow selected</button>}
            {purchaseSelection.length > 0 && <button disabled={submitting} onClick={buySelected}>Place demo order</button>}
          </div>
        </aside>
      )}
    </>
  )
}
