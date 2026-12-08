import { useState } from 'react'
import { api } from '../../api.js'
import { useApi } from '../../useApi.js'

export default function ManageAuthors() {
  const { data: authors, loading, error, reload } = useApi(api.getAuthors)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleCreateAuthor(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setSuccess('')
    try {
      await api.createAuthor({ name: name.trim(), city: city.trim() })
      setName('')
      setCity('')
      setSuccess('Author registered successfully.')
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h3>Manage Authors</h3>
      <h4>Add Author</h4>
      <form onSubmit={handleCreateAuthor}>
        <div>
          <label htmlFor="author-name">Name</label>
          <input id="author-name" value={name} onChange={e => setName(e.target.value)} required disabled={saving} />
        </div>
        <div>
          <label htmlFor="author-city">City</label>
          <input id="author-city" value={city} onChange={e => setCity(e.target.value)} disabled={saving} />
        </div>
        <button type="submit" disabled={saving || !name.trim()}>Add Author</button>
      </form>
      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}
      <h4>Registered Authors</h4>
      {loading && <p>Loading authors...</p>}
      {error && <p role="alert">{error}</p>}
      {authors?.length === 0 && <p>No authors found.</p>}
      {authors?.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>City</th><th>Books</th></tr></thead>
            <tbody>
              {authors.map(author => (
                <tr key={author.author_id}>
                  <td>{author.author_id}</td><td>{author.name}</td><td>{author.city || '—'}</td><td>{author.total_books}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
