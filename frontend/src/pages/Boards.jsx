import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { getErrorMessage } from '../api/errors'
import { useAuth } from '../context/AuthContext'
import AddForm from '../components/AddForm'

export default function Boards() {
  const { user, logout } = useAuth()
  const [boards, setBoards] = useState(null)
  const [error, setError] = useState('')

  const load = async () => setBoards((await api.get('/boards/')).data)
  useEffect(() => { load().catch((e) => setError(getErrorMessage(e))) }, [])

  const add = async (title) => {
    try { setError(''); await api.post('/boards/', { title }); await load(); return true }
    catch (e) { setError(getErrorMessage(e)); return false }
  }

  return (
    <>
      <header><strong>Task Board</strong><span>{user.username}</span><button onClick={logout}>Chiqish</button></header>
      <main>
        <h1>Doskalarim</h1>
        <AddForm placeholder="Yangi doska nomi" onAdd={add} />
        {error && <p className="error">{error}</p>}
        {!boards && !error && <p>Yuklanmoqda...</p>}
        {boards?.length === 0 && <p>Hali doska yo‘q. Birinchisini yarating.</p>}
        <div className="grid">{boards?.map((b) => <Link key={b.id} className="board" to={`/boards/${b.id}`}>{b.title}</Link>)}</div>
      </main>
    </>
  )
}
