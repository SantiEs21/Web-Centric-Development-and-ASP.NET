import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'

export default function AdminPage({ user }) {
  const [section, setSection] = useState('books')

  return (
    <section>
      <h2>Administration</h2>
      <p>Welcome, {user.name}!</p>

      <nav>
        <button onClick={() => setSection('books')}>Books</button>
        <button onClick={() => setSection('copies')}>Copies</button>
        <button onClick={() => setSection('users')}>Users</button>
        <button onClick={() => setSection('loans')}>Loans</button>
        <button onClick={() => setSection('fines')}>Fines</button>
      </nav>

      {section === 'books' && <ManageBooks />}
      {section === 'copies' && <h3>Manage Copies</h3>}
      {section === 'users' && <h3>Manage Users</h3>}
      {section === 'loans' && <h3>Manage Loans</h3>}
      {section === 'fines' && <h3>Manage Fines</h3>}
    </section>
  )
}

function ManageBooks() {
  const { data: books, loading, error, reload } = useApi(api.getBooks)
  const { data: authors, error: authorsError } = useApi(api.getAuthors)

  const [title, setTitle] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [year, setYear] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setAuthorId('')
    setYear('')
  }

  function handleEditBook(book) {
    setEditingId(book.book_id)
    setTitle(book.title)
    setAuthorId(String(book.author.author_id))
    setYear(String(book.publication_year))
    setFormError('')
    setSuccess('')
  }

  function handleCancel() {
    resetForm()
    setFormError('')
    setSuccess('')
  }

  async function handleSaveBook(event) {
    event.preventDefault()
    setFormError('')
    setSuccess('')
    setSaving(true)

    const book = {
      title: title.trim(),
      author_id: Number(authorId),
      publication_year: Number(year)
    }

    try {
      if (editingId === null) {
        await api.createBook(book)
        setSuccess('Book created successfully.')
      } else {
        await api.updateBook(editingId, book)
        setSuccess('Book updated successfully.')
      }

      resetForm()
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteBook(id) {
    if (!window.confirm('Delete this book?')) return

    setFormError('')
    setSuccess('')
    setSaving(true)

    try {
      await api.deleteBook(id)
      if (editingId === id) resetForm()
      setSuccess('Book deleted successfully.')
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h3>Manage Books</h3>
      <h4>{editingId === null ? 'Add Book' : 'Edit Book'}</h4>

      <form onSubmit={handleSaveBook}>
        <div>
          <label htmlFor="book-title">Title</label>
          <input
            id="book-title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            disabled={saving}
            required
          />
        </div>

        <div>
          <label htmlFor="book-author">Author</label>
          <select
            id="book-author"
            value={authorId}
            onChange={e => setAuthorId(e.target.value)}
            disabled={saving}
            required
          >
            <option value="">Select an author</option>
            {authors?.map(author => (
              <option key={author.author_id} value={author.author_id}>
                {author.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="book-year">Publication Year</label>
          <input
            id="book-year"
            type="number"
            min="1"
            max="9999"
            value={year}
            onChange={e => setYear(e.target.value)}
            disabled={saving}
            required
          />
        </div>

        <button type="submit" disabled={saving || !title.trim()}>
          {editingId === null ? 'Add Book' : 'Save Changes'}
        </button>
        {editingId !== null && (
          <button type="button" onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </form>

      {authorsError && <p>{authorsError}</p>}
      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}

      <h4>Registered Books</h4>
      {loading && <p>Loading books...</p>}
      {error && <p>{error}</p>}
      {books?.length === 0 && <p>No books found.</p>}

      {books && books.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Author</th>
              <th>Year</th>
              <th>Copies</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map(book => (
              <tr key={book.book_id}>
                <td>{book.book_id}</td>
                <td>{book.title}</td>
                <td>{book.author.name}</td>
                <td>{book.publication_year}</td>
                <td>{book.total_copies}</td>
                <td>
                  <button type="button" onClick={() => handleEditBook(book)} disabled={saving}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDeleteBook(book.book_id)} disabled={saving}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}