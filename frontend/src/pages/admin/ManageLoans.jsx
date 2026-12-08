import { useState } from 'react'
import { api } from '../../api.js'
import { useApi } from '../../useApi.js'

export default function ManageLoans() {
  const { data: loans, loading, error, reload } = useApi(api.getLoans)
  const { data: users, loading: usersLoading, error: usersError, reload: reloadUsers } = useApi(api.getUsers)
  const { data: copies, loading: copiesLoading, error: copiesError, reload: reloadCopies } = useApi(api.getCopies)
  const [userId, setUserId] = useState('')
  const [copyId, setCopyId] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  const activeUsers = (users ?? []).filter(user => user.card?.status === 'active')
  const availableCopies = (copies ?? []).filter(copy => copy.status === 'available')
  const formLoading = usersLoading || copiesLoading

  async function handleCreateLoan(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setSuccess('')
    try {
      await api.createLoan({ user_id: Number(userId), copy_id: Number(copyId) })
      setUserId('')
      setCopyId('')
      setSuccess('Loan registered successfully.')
      await Promise.all([reload(), reloadCopies(), reloadUsers()])
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleReturn(loanId) {
    if (!window.confirm('Register the return of this copy?')) return
    setSaving(true)
    setFormError('')
    setSuccess('')
    try {
      await api.returnLoan(loanId)
      setSuccess('Return registered successfully. Check Fines for any overdue charge.')
      await Promise.all([reload(), reloadCopies(), reloadUsers()])
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h3>Manage Loans</h3>
      <h4>New Loan</h4>
      {usersError && <p role="alert">{usersError}</p>}
      {copiesError && <p role="alert">{copiesError}</p>}
      {formLoading && <p>Loading readers and copies...</p>}
      <form onSubmit={handleCreateLoan}>
        <div>
          <label htmlFor="loan-user">Reader (active card)</label>
          <select id="loan-user" value={userId} onChange={e => setUserId(e.target.value)} required disabled={saving || formLoading}>
            <option value="">Select a reader</option>
            {activeUsers.map(user => <option key={user.user_id} value={user.user_id}>{user.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="loan-copy">Available Copy</label>
          <select id="loan-copy" value={copyId} onChange={e => setCopyId(e.target.value)} required disabled={saving || formLoading}>
            <option value="">Select a copy</option>
            {availableCopies.map(copy => <option key={copy.copy_id} value={copy.copy_id}>{copy.book.title} — {copy.barcode}</option>)}
          </select>
        </div>
        <button type="submit" disabled={saving || formLoading || !!usersError || !!copiesError || !activeUsers.some(u => String(u.user_id) === userId) || !availableCopies.some(c => String(c.copy_id) === copyId)}>Register Loan</button>
        <p className="muted">The API calculates the due date and any overdue fine.</p>
      </form>
      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}

      <h4>Registered Loans</h4>
      {loading && <p>Loading loans...</p>}
      {error && <p role="alert">{error}</p>}
      {loans?.length === 0 && <p>No loans found.</p>}
      {loans?.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Reader</th><th>Book</th><th>Barcode</th><th>Loan Date</th><th>Due Date</th><th>Return Date</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loans.map(loan => (
                <tr key={loan.loan_id}>
                  <td>{loan.user.name}</td>
                  <td>{loan.copy.book.title}</td>
                  <td>{loan.copy.barcode}</td>
                  <td>{loan.loan_date.slice(0, 10)}</td>
                  <td>{loan.due_date.slice(0, 10)}</td>
                  <td>{loan.return_date?.slice(0, 10) ?? '—'}</td>
                  <td><span className={`status ${loan.status}`}>{loan.status}</span></td>
                  <td>{loan.return_date == null ? <button type="button" disabled={saving || loading} onClick={() => handleReturn(loan.loan_id)}>Return</button> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
