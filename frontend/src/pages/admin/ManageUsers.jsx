import { useState } from 'react'
import { api } from '../../api.js'
import { useApi } from '../../useApi.js'

export default function ManageUsers() {
  const { data: users, loading, error, reload } = useApi(api.getUsers)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleCreateUser(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setSuccess('')

    try {
      await api.createUser({ name: name.trim(), email: email.trim(), phone: phone.trim() })
      setName('')
      setEmail('')
      setPhone('')
      setSuccess('Reader registered successfully.')
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleCard(user) {
    const nextStatus = user.card?.status === 'active' ? 'inactive' : 'active'
    const message = user.card
      ? `Change ${user.name}'s card to ${nextStatus}?`
      : `Issue a library card for ${user.name}?`
    if (!window.confirm(message)) return

    setSaving(true)
    setFormError('')
    setSuccess('')
    try {
      if (user.card) {
        await api.setCardStatus(user.card.card_id, nextStatus)
        setSuccess('Card status updated.')
      } else {
        await api.createCard(user.user_id)
        setSuccess('Library card issued.')
      }
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h3>Manage Users</h3>
      <h4>Register Reader</h4>
      <form onSubmit={handleCreateUser}>
        <div>
          <label htmlFor="reader-name">Name</label>
          <input id="reader-name" value={name} onChange={e => setName(e.target.value)} required disabled={saving} />
        </div>
        <div>
          <label htmlFor="reader-email">Email</label>
          <input id="reader-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={saving} />
        </div>
        <div>
          <label htmlFor="reader-phone">Phone</label>
          <input id="reader-phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} disabled={saving} />
        </div>
        <button type="submit" disabled={saving || !name.trim()}>Register Reader</button>
        <p className="muted">Reader registration does not create login credentials.</p>
      </form>
      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}

      <h4>Registered Readers</h4>
      {loading && <p>Loading readers...</p>}
      {error && <p role="alert">{error}</p>}
      {users?.length === 0 && <p>No readers found.</p>}
      {users?.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Card</th><th>Open Loans</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.user_id}>
                  <td>{user.user_id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone || '—'}</td>
                  <td><span className={`status ${user.card?.status ?? 'inactive'}`}>{user.card?.status ?? 'No card'}</span></td>
                  <td>{user.open_loans}</td>
                  <td>
                    <button type="button" disabled={saving || loading} onClick={() => handleCard(user)}>
                      {!user.card ? 'Issue Card' : user.card.status === 'active' ? 'Deactivate' : 'Activate'}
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
