import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

export default function Header({ title }) {
  const { user, logout } = useAuth()
  return (
    <header className="top">
      <Link to="/" className="brand"><Logo />Task Board</Link>
      {title && <h1 className="crumb">{title}</h1>}
      <div className="me">
        <span className="avatar" aria-hidden="true">{user.username[0].toUpperCase()}</span>
        <span className="uname">{user.username}</span>
        <button className="ghost" onClick={logout}>Chiqish</button>
      </div>
    </header>
  )
}
