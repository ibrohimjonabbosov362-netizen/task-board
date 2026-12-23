import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { getErrorMessage } from '../api/errors'
import { useAuth } from '../context/AuthContext'
import AddForm from '../components/AddForm'

export default function Boards() {
  const { user } = useAuth()
  const [boards, setBoards] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('all')

  const load = async () => setBoards((await api.get('/boards/')).data)
  useEffect(() => { load().catch((e) => setError(getErrorMessage(e))) }, [])

  const add = async (title) => {
    try {
      setError(''); await api.post('/boards/', { title }); await load()
      window.dispatchEvent(new Event('boards-changed')); return true
    } catch (e) { setError(getErrorMessage(e)); return false }
  }

  const shown = boards?.filter((b) =>
    b.title.toLowerCase().includes(q.toLowerCase()) &&
    (tab === 'all' || (tab === 'mine') === (b.owner === user.username)))

  return (
    <main className="page">
      <div className="page-head"><h1>Doskalar</h1><AddForm placeholder="Yangi doska nomi" onAdd={add} /></div>
      <div className="filters">
        <input className="search" placeholder="Doska qidirish" value={q} onChange={(e) => setQ(e.target.value)} />
        {[['all', 'Hammasi'], ['mine', 'Meniki'], ['shared', 'Menga ulashilgan']].map(([k, l]) =>
          <button key={k} className={tab === k ? 'tog on' : 'tog'} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {!boards && !error && [0, 1, 2].map((i) => <div key={i} className="board skel" />)}
        {shown?.map((b) => (
          <Link key={b.id} className="board" to={`/boards/${b.id}`}>
            <span className={`tile t${b.id % 3}`}>{b.title[0]?.toUpperCase()}</span>
            <strong>{b.title}</strong>
            <small>{b.owner === user.username ? 'Egasi: siz' : `Egasi: ${b.owner}`} · {new Date(b.created_at).toLocaleDateString('en-GB')}</small>
          </Link>
        ))}
      </div>
      {boards && shown.length === 0 && <p className="empty">{boards.length ? 'Hech narsa topilmadi.' : 'Hali doska yo‘q. Yuqoridan birinchisini yarating.'}</p>}
    </main>
  )
}
