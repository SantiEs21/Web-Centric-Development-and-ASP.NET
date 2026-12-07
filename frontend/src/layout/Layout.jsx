import { NavLink, Outlet } from 'react-router-dom'

// Common frame for every page: the menu on top and, below it,
// the page that matches the current address (<Outlet />).
export default function Layout() {
  return (
    <>
      <header>
        <h1>Library Management System</h1>

        <nav>
          <NavLink to ="/">Catalog</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
