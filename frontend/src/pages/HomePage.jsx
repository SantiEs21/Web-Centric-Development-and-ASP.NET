import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'

export default function HomePage() {
  const { data: books, loading, error } = useApi(api.getBooks)
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const filteredBooks = (books ?? []).filter(book =>
    [book.title, book.author.name, ...book.categories.map(c => c.name)]
      .some(value => value.toLowerCase().includes(query))
  )

  return (
    <section className="catalog-page">
      <h2>Welcome to your library</h2>
      <p className="intro">Explore the collection, discover books and check their availability.</p>

      <div className="catalog-search">
        <label htmlFor="catalog-search">Search the catalog</label>
        <input id="catalog-search" type="search" placeholder="Search by title, author or category" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <h3>Library Catalog</h3>
      {loading && <p>Loading books...</p>}
      {error && <p role="alert">{error}</p>}
      {books && !loading && <p className="muted">{filteredBooks.length} of {books.length} books</p>}
      {books && filteredBooks.length === 0 && <p>No books found.</p>}
      {filteredBooks.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Title</th><th>Author</th><th>Category</th><th>Availability</th></tr>
            </thead>
            <tbody>
              {filteredBooks.map(book => (
                <tr key={book.book_id}>
                  <td className="book-title">{book.title}</td>
                  <td>{book.author.name}</td>
                  <td>{book.categories.map(c => c.name).join(', ') || '—'}</td>
                  <td><span className={`status ${book.available_copies > 0 ? 'available' : 'unavailable'}`}>{book.available_copies} / {book.total_copies}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
