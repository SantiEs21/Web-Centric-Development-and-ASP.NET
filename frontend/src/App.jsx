import {useState} from 'react'
import{
  BrowserRouter,
  Routes,
  Route,
  Navigate
}from 'react-router-dom'

import Layout from './layout/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import AdminPage from './pages/AdminPage.jsx'

export default function App(){
  const [user, setUser] = useState(null)

  return(
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element ={<HomePage setUser = {setUser}/>}/>

          <Route 
            path="/account" 
            element={
              user?.role === 'Member'
              ? <AccountPage user={user}/> : <Navigate to="/" replace />
            }
          />

          <Route 
            path="/admin" 
            element={
              user?.role === 'Admin'
              ? <AccountPage user={user}/> : <Navigate to="/" replace />
            }
          />

          <Route 
            path="*" 
            element={<Navigate to="/" replace />}
          />

        </Route>
      </Routes>
    </BrowserRouter>
  )
}