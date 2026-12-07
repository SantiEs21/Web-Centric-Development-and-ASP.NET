import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useApi } from '../useApi.js'

export default function HomePage({ user }) {
  const { data: books, loading, error, reload } = useApi(api.getBooks)
  const [search, setSearch] = useState('')
  const [borrowingId, setBorrowingId] = useState(null)
  const [borrowError, setBorrowError] = useState('')
  const [success, setSuccess] = useState('')

  const query = search.trim().toLowerCase()
  const filteredBooks = (books ?? []).filter(book =>
    [book.title, book.author.name, ...book.categories.map(c => c.name)]
      .some(value => value.toLowerCase().includes(query))
  )

  async function handleBorrow(book) {
    if (user?.role !== 'Member' || borrowingId !== null || book.available_copies <= 0) return
    if (!window.confirm(`Borrow "${book.title}"?`)) return

    setBorrowingId(book.book_id)
    setBorrowError('')
    setSuccess('')

    try {
      // A loan refers to a physical copy, not directly to a book.
      const copies = await api.getCopies()
      const copy = copies.find(c =>
        c.book.book_id === book.book_id && c.status === 'available'
      )

      if (!copy) throw new Error('No available copies of this book.')

      const loan = await api.createLoan({
        user_id: user.user_id,
        copy_id: copy.copy_id
      })

      const dueDate = loan?.due_date?.slice(0, 10)
      setSuccess(`You borrowed "${book.title}" successfully.${dueDate ? ` Due date: ${dueDate}.` : ''}`)
    } catch (err) {
      setBorrowError(err.message)
    } finally {
      // Refresh even after a conflict: another reader may have borrowed the copy.
      await reload()
      setBorrowingId(null)
    }
  }

  return (
    <section className="catalog-page">
      <h2>Welcome to your library</h2>
      <p className="intro">Explore the collection, discover books and check their availability.</p>

      <div className="catalog-search">
        <label htmlFor="catalog-search">Search the catalog</label>
        <input id="catalog-search" type="search" placeholder="Search by title, author or category" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <h3>Library Catalog</h3>
      {!user && <p className="muted">Log in with your member account to borrow books.</p>}
      {user?.role === 'Admin' && <p className="muted">Register loans in <Link to="/admin">Administration</Link>.</p>}
      {loading && <p>Loading books...</p>}
      {error && <p role="alert">{error}</p>}
      {borrowError && <p role="alert">{borrowError}</p>}
      {success && <p role="status">{success} <Link to="/account">View My Account</Link></p>}
      {books && !loading && <p className="muted">{filteredBooks.length} of {books.length} books</p>}
      {books && filteredBooks.length === 0 && <p>No books found.</p>}
      {filteredBooks.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Title</th><th>Author</th><th>Category</th><th>Availability</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filteredBooks.map(book => (
                <tr key={book.book_id}>
                  <td className="book-title">{book.title}</td>
                  <td>{book.author.name}</td>
                  <td>{book.categories.map(c => c.name).join(', ') || '—'}</td>
                  <td><span className={`status ${book.available_copies > 0 ? 'available' : 'unavailable'}`}>{book.available_copies} / {book.total_copies}</span></td>
                  <td>
                    {book.available_copies <= 0 ? (
                      <button type="button" disabled>Unavailable</button>
                    ) : user?.role === 'Member' ? (
                      <button type="button" disabled={borrowingId !== null || loading || !!error} onClick={() => handleBorrow(book)}>
                        {borrowingId === book.book_id ? 'Borrowing...' : 'Borrow'}
                      </button>
                    ) : (
                      <span className="muted">{user ? 'Use Administration' : 'Log in to borrow'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
