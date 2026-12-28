import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A good book opens a new world</p>
          <h1>Find your next favorite read at City Library</h1>
          <p>Explore our collection, borrow books online, and keep your reading organized in one welcoming place.</p>
          <Link className="button" to="/books">Explore the collection</Link>
        </div>
        <img src="/images/reading-shelves.svg" alt="A reader enjoying a book beside library shelves" className="hero-art" />
      </section>
      <section className="grid" aria-label="Library services">
        <article className="card">
          <h2>Discover</h2>
          <p>Search by title, author, category, or ISBN to find a book that fits your interests.</p>
        </article>
        <article className="card">
          <h2>Borrow with ease</h2>
          <p>Create an account to borrow available titles and see your due dates from My Books.</p>
        </article>
        <article className="card">
          <h2>Keep in touch</h2>
          <p>Have a question or suggestion? Send a message through our contact page.</p>
        </article>
      </section>
    </>
  )
}
