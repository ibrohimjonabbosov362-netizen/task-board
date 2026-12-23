import { useEffect, useState } from 'react'
import api from '../api/client'
import { getErrorMessage } from '../api/errors'
import { useAuth } from '../context/AuthContext'
import AddForm from './AddForm'

export default function Comments({ taskId }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const load = async () => setItems((await api.get('/comments/', { params: { task: taskId } })).data)
  useEffect(() => { load().catch((e) => setError(getErrorMessage(e))) }, [taskId])

  const remove = async (cid) => {
    try { await api.delete(`/comments/${cid}/`); await load() } catch (e) { setError(getErrorMessage(e)) }
  }

  const add = async (text) => {
    try { setError(''); await api.post('/comments/', { task: taskId, text }); await load(); return true }
    catch (e) { setError(getErrorMessage(e)); return false }
  }

  return (
    <div className="comments">
      <h3>Kommentlar</h3>
      {items.length === 0 && <p className="hint">Hali komment yo‘q.</p>}
      {items.map((c) => <p key={c.id} className="cm"><span><b>{c.author}:</b> {c.text}</span>{c.author === user.username && <button className="x" aria-label="Kommentni o‘chirish" onClick={() => remove(c.id)}>×</button>}</p>)}
      {error && <p className="error">{error}</p>}
      <AddForm placeholder="Komment yozing" onAdd={add} />
    </div>
  )
}
