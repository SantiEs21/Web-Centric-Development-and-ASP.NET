// Every call to the backend goes through this file.
// The base address comes from .env.development (VITE_API_URL).
const BASE_URL = import.meta.env.VITE_API_URL

async function request(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the API. Is the backend running on ' + BASE_URL + '?')
  }

  if (response.status === 204) return null

  const text = await response.text()
  const data = text ? tryParseJson(text) : null

  if (!response.ok) throw new Error(errorMessage(data, response.status))
  return data
}

function tryParseJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

// The API answers errors either as plain text ("Email already registered.")
// or, for validation errors, as an object with an "errors" list.
function errorMessage(data, status) {
  if (typeof data === 'string' && data) return data
  if (data?.errors) return Object.values(data.errors).flat().join(' ')
  if (data?.title) return data.title
  return 'Request failed (' + status + ')'
}

export const api = {
  // Books
  getBooks: () => request('/books'),
  createBook: (book) => request('/books', { method: 'POST', body: book }),

  // Authors
  getAuthors: () => request('/authors'),

  // Copies
  getCopies: () => request('/bookcopies'),
  createCopy: (copy) => request('/bookcopies', { method: 'POST', body: copy }),

  // Users and cards
  getUsers: () => request('/users'),
  getUser: (id) => request(`/users/${id}`),
  getUserLoans: (id) => request(`/users/${id}/loans`),
  getUserFines: (id) => request(`/users/${id}/fines`),
  createUser: (user) => request('/users', { method: 'POST', body: user }),
  createCard: (userId) => request('/usercards', { method: 'POST', body: { user_id: userId } }),
  setCardStatus: (cardId, status) => request(`/usercards/${cardId}/status`, { method: 'PATCH', body: { status } }),

  // Loans
  getLoans: () => request('/loans'),
  createLoan: (loan) => request('/loans', { method: 'POST', body: loan }),
  returnLoan: (loanId) => request(`/loans/${loanId}/return`, { method: 'PATCH' }),

  // Fines
  getFines: () => request('/fines'),
  payFine: (fineId) => request(`/fines/${fineId}/pay`, { method: 'PATCH' }),

  login: (email, password) => request('/users/login', {method: 'POST', body: {email, password}}),
}
