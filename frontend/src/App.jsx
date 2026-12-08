import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './layout/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import AdminPage from './pages/AdminPage.jsx'

export default function App() {
  const [user, setUser] = useState(null)

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout user={user} setUser={setUser} />}>
          <Route path="/" element={<HomePage key={user?.user_id ?? "guest"} user={user} />} />
          <Route path="/account" element={
            user?.role === 'Member'
              ? <AccountPage key={user.user_id} user={user} />
              : <Navigate to="/" replace />
          } />
          <Route path="/admin" element={
            user?.role === 'Admin'
              ? <AdminPage key={user.user_id} user={user} />
              : <Navigate to="/" replace />
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
