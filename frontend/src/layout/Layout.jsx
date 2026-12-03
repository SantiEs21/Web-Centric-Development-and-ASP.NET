import { NavLink, Outlet } from 'react-router-dom'

// Common frame for every page: the menu on top and, below it,
// the page that matches the current address (<Outlet />).
export default function Layout() {
  return (
    <>
      <header>
        <nav>
          <NavLink to="/">Home</NavLink> | <NavLink to="/books">Books</NavLink> |{' '}
          <NavLink to="/users">Users</NavLink> | <NavLink to="/loans">Loans</NavLink> |{' '}
          <NavLink to="/fines">Fines</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
