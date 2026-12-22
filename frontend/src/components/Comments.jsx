import { useEffect, useState } from 'react'
import api from '../api/client'
import { getErrorMessage } from '../api/errors'
import AddForm from './AddForm'

export default function Comments({ taskId }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const load = async () => setItems((await api.get('/comments/', { params: { task: taskId } })).data)
  useEffect(() => { load().catch((e) => setError(getErrorMessage(e))) }, [taskId])

  const add = async (text) => {
    try { setError(''); await api.post('/comments/', { task: taskId, text }); await load(); return true }
    catch (e) { setError(getErrorMessage(e)); return false }
  }

  return (
    <div className="comments">
      <h3>Kommentlar</h3>
      {items.map((c) => <p key={c.id}><b>{c.author}:</b> {c.text}</p>)}
      {error && <p className="error">{error}</p>}
      <AddForm placeholder="Komment yozing" onAdd={add} />
    </div>
  )
}
