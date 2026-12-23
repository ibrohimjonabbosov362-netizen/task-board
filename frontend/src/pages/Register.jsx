import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'
import { getErrorMessage } from '../api/errors'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try { await api.post('/auth/register/', form); navigate('/login') }
    catch (err) { setError(getErrorMessage(err)) }
  }

  return (
    <AuthLayout><form className="auth" onSubmit={submit}>
      <h1>Ro‘yxatdan o‘tish</h1>
      <label>Login<input name="username" value={form.username} onChange={set} required /></label>
      <label>Email<input name="email" type="email" value={form.email} onChange={set} required /></label>
      <label>Parol<input name="password" type="password" minLength={6} value={form.password} onChange={set} required /></label>
      {error && <p className="error">{error}</p>}
      <button>Ro‘yxatdan o‘tish</button>
      <Link to="/login">Kirish sahifasi</Link>
    </form></AuthLayout>
  )
}
