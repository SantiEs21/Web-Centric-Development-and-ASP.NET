import { useState } from 'react'
import { api } from '../../api.js'
import { useApi } from '../../useApi.js'

export default function ManageCategories() {
  const { data: categories, loading, error, reload } = useApi(api.getCategories)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleCreateCategory(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setSuccess('')
    try {
      await api.createCategory({ name: name.trim() })
      setName('')
      setSuccess('Category registered successfully.')
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h3>Manage Categories</h3>
      <h4>Add Category</h4>
      <form onSubmit={handleCreateCategory}>
        <div>
          <label htmlFor="category-name">Name</label>
          <input id="category-name" value={name} onChange={e => setName(e.target.value)} required disabled={saving} />
        </div>
        <button type="submit" disabled={saving || !name.trim()}>Add Category</button>
      </form>
      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}
      <h4>Registered Categories</h4>
      {loading && <p>Loading categories...</p>}
      {error && <p role="alert">{error}</p>}
      {categories?.length === 0 && <p>No categories found.</p>}
      {categories?.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Books</th></tr></thead>
            <tbody>
              {categories.map(category => (
                <tr key={category.category_id}>
                  <td>{category.category_id}</td><td>{category.name}</td><td>{category.total_books}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
