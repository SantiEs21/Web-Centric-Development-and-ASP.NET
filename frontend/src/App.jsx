import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './layout/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import BooksPage from './pages/BooksPage.jsx'
import UsersPage from './pages/UsersPage.jsx'
import LoansPage from './pages/LoansPage.jsx'
import FinesPage from './pages/FinesPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// Every address of the app and the page it shows.
// To add a page: create it in pages/, add a <Route> here and a link in Layout.jsx.
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route path="/fines" element={<FinesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
