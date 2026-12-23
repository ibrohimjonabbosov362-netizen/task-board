import { useState } from 'react'
import api from '../api/client'
import Comments from './Comments'

export default function TaskModal({ task, run, onClose }) {
  const [form, setForm] = useState({ title: task.title, description: task.description || '', due_date: task.due_date || '' })
  const [fail, setFail] = useState(false)
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const save = async (e) => {
    e.preventDefault()
    if (await run(() => api.patch(`/tasks/${task.id}/`, { ...form, due_date: form.due_date || null }))) onClose()
    else setFail(true)
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <form onSubmit={save}>
          <label>Sarlavha<input name="title" value={form.title} onChange={set} required /></label>
          <label>Tavsif<textarea name="description" rows={4} value={form.description} onChange={set} /></label>
          <label>Muddat<input name="due_date" type="date" value={form.due_date} onChange={set} /></label>
          {fail && <p className="error">Saqlanmadi. Maydonlarni va server ishlayotganini tekshiring.</p>}
          <button>Saqlash</button> <button type="button" className="plain" onClick={onClose}>Yopish</button>
        </form>
        <Comments taskId={task.id} />
      </div>
    </div>
  )
}
