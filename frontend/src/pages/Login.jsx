import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/errors'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try { await login(form.username, form.password); navigate('/') }
    catch (err) { setError(getErrorMessage(err)) }
    finally { setBusy(false) }
  }

  return (
    <AuthLayout><form className="auth" onSubmit={submit}>
      <h1>Task Board</h1>
      <label>Login<input name="username" value={form.username} onChange={set} required /></label>
      <label>Parol<input name="password" type="password" value={form.password} onChange={set} required /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>Kirish</button>
      <Link to="/register">Ro‘yxatdan o‘ting</Link>
    </form></AuthLayout>
  )
}
