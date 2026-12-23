import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import api from '../api/client'
import Header from './Header'

export default function AppLayout() {
  const [boards, setBoards] = useState([])
  const { pathname } = useLocation()
  const load = () => api.get('/boards/').then((r) => setBoards(r.data)).catch(() => {})
  useEffect(() => { load() }, [pathname])
  useEffect(() => {
    window.addEventListener('boards-changed', load)
    return () => window.removeEventListener('boards-changed', load)
  }, [])

  return (
    <>
      <Header />
      <div className="shell">
        <aside className="side">
          <NavLink to="/" end>Barcha doskalar</NavLink>
          <h3>Doskalarim</h3>
          {boards.map((b) => <NavLink key={b.id} to={`/boards/${b.id}`}>{b.title}</NavLink>)}
        </aside>
        <div className="content"><Outlet /></div>
      </div>
    </>
  )
}
