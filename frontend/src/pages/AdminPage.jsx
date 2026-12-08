import { useState } from 'react'
import { api } from '../api.js'
import { useApi } from '../useApi.js'
import ManageAuthors from './admin/ManageAuthors.jsx'
import ManageCategories from './admin/ManageCategories.jsx'
import ManageUsers from './admin/ManageUsers.jsx'
import ManageLoans from './admin/ManageLoans.jsx'
import ManageFines from './admin/ManageFines.jsx'

export default function AdminPage({ user }) {
  const [section, setSection] = useState('books')

  return (
    <section className="admin-page">
      <h2>Administration</h2>
      <p>Welcome, {user.name}!</p>

      <nav className="admin-tabs" aria-label="Administration sections">
        {['books', 'authors', 'categories', 'copies', 'users', 'loans', 'fines'].map(tab => (
          <button
            key={tab}
            type="button"
            className={section === tab ? 'active' : ''}
            aria-pressed={section === tab}
            onClick={() => setSection(tab)}
          >
            {tab[0].toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      {section === 'books' && <ManageBooks />}
      {section === 'authors' && <ManageAuthors />}
      {section === 'categories' && <ManageCategories />}
      {section === 'copies' && <ManageCopies />}
      {section === 'users' && <ManageUsers />}
      {section === 'loans' && <ManageLoans />}
      {section === 'fines' && <ManageFines />}
    </section>
  )
}

function ManageBooks() {
  const { data: books, loading, error, reload } = useApi(api.getBooks)
  const { data: authors, loading: authorsLoading, error: authorsError } = useApi(api.getAuthors)
  const { data: categories, loading: categoriesLoading, error: categoriesError } = useApi(api.getCategories)
  const optionsReady = !authorsLoading && !categoriesLoading && !authorsError && !categoriesError && authors && categories

  const [title, setTitle] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [year, setYear] = useState('')
  const [categoryIds, setCategoryIds] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setAuthorId('')
    setYear('')
    setCategoryIds([])
  }

  function handleEditBook(book) {
    setEditingId(book.book_id)
    setTitle(book.title)
    setAuthorId(String(book.author.author_id))
    setYear(String(book.publication_year))
    setCategoryIds(book.categories.map(category => category.category_id))
    setFormError('')
    setSuccess('')
  }

  function handleCancel() {
    resetForm()
    setFormError('')
    setSuccess('')
  }

  function toggleCategory(id) {
    setCategoryIds(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id])
  }

  async function handleSaveBook(event) {
    event.preventDefault()
    if (!optionsReady || saving) return
    setFormError('')
    setSuccess('')
    setSaving(true)

    const book = {
      title: title.trim(),
      author_id: Number(authorId),
      publication_year: Number(year),
      category_ids: categoryIds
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
      <p className="muted">Register new authors and categories in their respective tabs, then select them here.</p>
      {(authorsLoading || categoriesLoading) && <p>Loading authors and categories...</p>}
      {authorsError && <p role="alert">{authorsError}</p>}
      {categoriesError && <p role="alert">{categoriesError}</p>}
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
            disabled={saving || !optionsReady}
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

        <fieldset className="category-options" disabled={saving || !optionsReady}>
          <legend>Categories</legend>
          <div className="category-list">
            {categories?.map(category => (
              <label key={category.category_id}>
                <input type="checkbox" checked={categoryIds.includes(category.category_id)}
                  onChange={() => toggleCategory(category.category_id)} />
                {category.name}
              </label>
            ))}
            {categories?.length === 0 && <span className="muted">No categories registered yet.</span>}
          </div>
        </fieldset>

        <button type="submit" disabled={saving || !optionsReady || !title.trim() || !authorId}>
          {editingId === null ? 'Add Book' : 'Save Changes'}
        </button>
        {editingId !== null && (
          <button type="button" onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </form>

      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}

      <h4>Registered Books</h4>
      {loading && <p>Loading books...</p>}
      {error && <p>{error}</p>}
      {books?.length === 0 && <p>No books found.</p>}

      {books && books.length > 0 && (
        <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Author</th>
              <th>Year</th>
              <th>Categories</th>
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
                <td>{book.categories.map(category => category.name).join(', ') || '—'}</td>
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
        </div>
      )}
    </section>
  )
}


function ManageCopies() {
  const { data: copies, loading, error, reload } = useApi(api.getCopies)
  const { data: books, loading: booksLoading, error: booksError } =
    useApi(api.getBooks)

  const [bookId, setBookId] = useState('')
  const [barcode, setBarcode] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleCreateCopy(event) {
    event.preventDefault()
    setFormError('')
    setSuccess('')
    setSaving(true)

    try {
      await api.createCopy({
        book_id: Number(bookId),
        barcode: barcode.trim()
      })

      setBookId('')
      setBarcode('')
      setSuccess('Copy created successfully.')
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h3>Manage Copies</h3>
      <h4>Add Copy</h4>

      {booksLoading && <p>Loading books...</p>}
      {booksError && <p role="alert">{booksError}</p>}
      {books?.length === 0 && <p>Register a book first.</p>}

      <form onSubmit={handleCreateCopy}>
        <div>
          <label htmlFor="copy-book">Book</label>
          <select
            id="copy-book"
            value={bookId}
            onChange={e => setBookId(e.target.value)}
            disabled={saving || booksLoading || !books?.length}
            required
          >
            <option value="">Select a book</option>
            {books?.map(book => (
              <option key={book.book_id} value={book.book_id}>
                {book.title} — {book.author.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="copy-barcode">Barcode</label>
          <input
            id="copy-barcode"
            value={barcode}
            onChange={e => setBarcode(e.target.value)}
            disabled={saving}
            required
          />
        </div>

        <button type="submit" disabled={saving || booksLoading || !bookId || !barcode.trim()}>
          Add Copy
        </button>
      </form>

      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}

      <h4>Registered Copies</h4>
      {loading && <p>Loading copies...</p>}
      {error && <p role="alert">{error}</p>}
      {copies?.length === 0 && <p>No copies found.</p>}

      {copies && copies.length > 0 && (
        <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Book</th>
              <th>Barcode</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {copies.map(copy => (
              <tr key={copy.copy_id}>
                <td>{copy.copy_id}</td>
                <td>{copy.book.title}</td>
                <td>{copy.barcode}</td>
                <td><span className={`status ${copy.status}`}>{copy.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </section>
  )
}
