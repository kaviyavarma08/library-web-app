export default function About() {
  return (
    <section className="about-page">
      <header className="page-intro about-intro">
        <div>
          <p className="eyebrow">About City Library</p>
          <h1>A welcoming place for curious minds</h1>
          <p>
            We make it easier for readers to discover stories, learn something new, and keep
            track of the books they borrow. City Library brings our catalogue and borrowing
            essentials together in a simple online experience.
          </p>
        </div>
        <img src="/images/reading-shelves.svg" alt="A reader surrounded by books" className="page-art" />
      </header>

      <h2>Here to help you read more</h2>
      <div className="grid">
        <article className="card">
          <h2>Find the right book</h2>
          <p>Browse titles and search by book name, author, category, or ISBN. Each listing shows its current availability.</p>
        </article>
        <article className="card">
          <h2>Borrow on your schedule</h2>
          <p>Sign in to borrow available books and use My Books to review your loans, due dates, and return status.</p>
        </article>
        <article className="card">
          <h2>Care for the collection</h2>
          <p>Returning books on time helps make more titles available to other readers in our community.</p>
        </article>
      </div>

      <section className="policy-callout" aria-labelledby="borrowing-policy">
        <h2 id="borrowing-policy">Borrowing at a glance</h2>
        <p>Each loan lasts 14 days, and members may borrow up to 3 books at a time.</p>
        <p>Overdue books incur a fine of Rs 5 per day. Your current due dates are available in My Books.</p>
      </section>
    </section>
  )
}
