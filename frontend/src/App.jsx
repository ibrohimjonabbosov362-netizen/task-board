import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Boards from './pages/Boards'
import BoardPage from './pages/BoardPage'

export default function App() {
  return (
    <BrowserRouter><AuthProvider><Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Boards />} />
          <Route path="/boards/:id" element={<BoardPage />} />
        </Route>
      </Route>
    </Routes></AuthProvider></BrowserRouter>
  )
}
