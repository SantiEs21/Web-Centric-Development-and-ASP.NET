import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {api} from '../api.js'
import {useApi} from '../useApi.js'

export default function HomePage({setUser}){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const {data: books, loading, error: booksError} = useApi(api.getBooks)

  const navigate = useNavigate()

  async function handleLogin(event){
    event.preventDefault()
    setError('')

    try{
      const user = await api.login(email, password)

      setUser(user)

      if(user.role === 'Admin'){
        navigate('/admin')
      }else{
        navigate('/account')
      }
    }catch(err){
      setError(err.message)
    }
  }

  return(
    <section>
      <h2>Library Catalog</h2>
      {loading && <p>{booksError}</p>}
      {books && (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>Availability</th>
            </tr>
          </thead>

          <tbody>
            {books.map(book => (
              <tr key={book.book_id}>
                <td>{book.title}</td>
                <td>{book.author.name}</td>
                <td>{book.categories.map(c => c.name).join(', ')}</td>
                <td>{book.available_copies} / {book.total_copies}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h3>Login</h3>
      <form onSubmit={handleLogin}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />
        </div>
        <button type="submit">Login</button>
        {error && <p>{error}</p>}
      </form>
    </section>
  )
}