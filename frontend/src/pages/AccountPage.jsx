import { api } from '../api.js'
import { useApi } from '../useApi.js'

export default function AccountPage({ user }) {

  const { data: profile, loading: profileLoading, error: profileError } = useApi(() => api.getUser(user.user_id))

  const { data: loans, loading: loansLoading, error: loansError } = useApi(() => api.getUserLoans(user.user_id))

  const { data: fines, loading: finesLoading, error: finesError } = useApi(() => api.getUserFines(user.user_id))

    return (
        <section>
            <h2>My Account</h2>
            <p>Welcome, {user.name}!</p>

            <h3>Personal Information</h3>

            {profileLoading && <p>Loading profile...</p>}
            {profileError && <p>{profileError}</p>}

            {profile && (
                <div>
                    <p>Name: {profile.name}</p>
                    <p>Email: {profile.email}</p>
                    <p>Phone: {profile.phone}</p>
                    <p>Card status: {profile.card?.status ?? 'No card'}</p>
                </div>
            )}
            <h3>My Loans</h3>

            {loansLoading && <p>Loading loans...</p>}
            {loansError && <p>{loansError}</p>}

            {loans?.length === 0 && <p>No loans found.</p>}

            {loans && loans.length > 0 && (
                <table>
                    <thead>
                        <tr>
                            <th>Book</th>
                            <th>Loan Date</th>
                            <th>Due Date</th>
                            <th>Return Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loans.map(loan => (
                            <tr key={loan.loan_id}>
                                <td>{loan.book.title}</td>
                                <td>{loan.loan_date.slice(0, 10)}</td>
                                <td>{loan.due_date.slice(0, 10)}</td>
                                <td>{loan.return_date?.slice(0, 10) ?? '-'}</td>
                                <td>{loan.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            <h3>My Fines</h3>

            {finesLoading && <p>Loading fines...</p>}
            {finesError && <p>{finesError}</p>}

            {fines && (
                <div>
                    <p>Total fines: {fines.total_fines}</p>
                    <p>Unpaid fines: {fines.unpaid_fines}</p>
                    <p>
                        Outstanding amount: {fines.outstanding_amount.toFixed(2)}
                    </p>

                    {fines.fines.length === 0 && <p>No fines found.</p>}

                    {fines.fines.length > 0 && (
                        <table>
                            <thead>
                                <tr>
                                    <th>Book</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {fines.fines.map(fine => (
                                    <tr key={fine.fine_id}>
                                        <td>{fine.book.title}</td>
                                        <td>{fine.amount.toFixed(2)}</td>
                                        <td>{fine.paid ? 'Paid' : 'Unpaid'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </section>
    )
}