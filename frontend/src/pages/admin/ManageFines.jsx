import { useState } from 'react'
import { api } from '../../api.js'
import { useApi } from '../../useApi.js'

export default function ManageFines() {
  const { data: fines, loading, error, reload } = useApi(api.getFines)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  async function handlePayFine(fineId) {
    if (!window.confirm('Mark this fine as paid?')) return
    setSaving(true)
    setFormError('')
    setSuccess('')
    try {
      await api.payFine(fineId)
      setSuccess('Payment registered successfully.')
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const outstanding = (fines ?? []).filter(fine => !fine.paid).reduce((sum, fine) => sum + Number(fine.amount), 0)

  return (
    <section>
      <h3>Manage Fines</h3>
      {loading && <p>Loading fines...</p>}
      {error && <p role="alert">{error}</p>}
      {formError && <p role="alert">{formError}</p>}
      {success && <p role="status">{success}</p>}
      {fines && <p className="summary">Outstanding amount: <strong>{outstanding.toFixed(2)}</strong></p>}
      {fines?.length === 0 && <p>No fines found.</p>}
      {fines?.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>ID</th><th>Reader</th><th>Book</th><th>Loan ID</th><th>Amount</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {fines.map(fine => (
                <tr key={fine.fine_id}>
                  <td>{fine.fine_id}</td>
                  <td>{fine.user.name}</td>
                  <td>{fine.book.title}</td>
                  <td>{fine.loan.loan_id}</td>
                  <td>{Number(fine.amount).toFixed(2)}</td>
                  <td><span className={`status ${fine.paid ? 'paid' : 'unpaid'}`}>{fine.paid ? 'Paid' : 'Unpaid'}</span></td>
                  <td>{fine.paid ? '—' : <button type="button" disabled={saving || loading} onClick={() => handlePayFine(fine.fine_id)}>Mark as Paid</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted">Payments are recorded in the system; no online payment is processed.</p>
    </section>
  )
}
