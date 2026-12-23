import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { DragDropContext } from '@hello-pangea/dnd'
import api from '../api/client'
import { getErrorMessage } from '../api/errors'
import { useAuth } from '../context/AuthContext'
import Column from '../components/Column'
import AddForm from '../components/AddForm'
import TaskModal from '../components/TaskModal'

export default function BoardPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [board, setBoard] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [q, setQ] = useState('')
  const [late, setLate] = useState(false)
  const today = new Date().toISOString().slice(0, 10)
  const filtering = !!q || late
  const match = (t) =>
    (!q || `${t.title} ${t.description || ''}`.toLowerCase().includes(q.toLowerCase())) &&
    (!late || (t.due_date && t.due_date < today))

  const load = useCallback(async () => setBoard((await api.get(`/boards/${id}/`)).data), [id])
  useEffect(() => { setBoard(null); load().catch((e) => setError(getErrorMessage(e))) }, [load])

  const run = async (request) => {
    try { setError(''); await request(); await load(); return true }
    catch (e) { setError(getErrorMessage(e)); return false }
  }
  const changed = () => window.dispatchEvent(new Event('boards-changed'))

  const rename = async () => {
    const title = window.prompt('Doska nomi', board.title)?.trim()
    if (title && title !== board.title && await run(() => api.patch(`/boards/${id}/`, { title }))) changed()
  }
  const removeBoard = async () => {
    if (!window.confirm(`"${board.title}" doskasi o‘chirilsinmi? Ichidagi hamma vazifa ham o‘chadi.`)) return
    try { await api.delete(`/boards/${id}/`); changed(); navigate('/') }
    catch (e) { setError(getErrorMessage(e)) }
  }

  const onDragEnd = async ({ source, destination, draggableId }) => {
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return
    const previous = board
    const next = structuredClone(board)
    const find = (cid) => next.columns.find((c) => String(c.id) === cid)
    const [task] = find(source.droppableId).tasks.splice(source.index, 1)
    task.column = Number(destination.droppableId)
    find(destination.droppableId).tasks.splice(destination.index, 0, task)
    setBoard(next)
    setError('')
    try {
      await api.post(`/tasks/${draggableId}/move/`, { column: task.column, position: destination.index })
    } catch (e) { setBoard(previous); setError(getErrorMessage(e)) }
  }

  if (!board) return error ? <p className="error bar">{error}</p> : <p className="note">Yuklanmoqda...</p>

  const all = board.columns.flatMap((c) => c.tasks)
  const done = board.columns.at(-1)?.tasks.length || 0
  const overdue = board.columns.slice(0, -1).flatMap((c) => c.tasks).filter((t) => t.due_date && t.due_date < today).length

  return (
    <>
      <div className="toolbar">
        <div className="tb-row">
          <h1>{board.title}</h1>
          <button className="plain" onClick={rename}>Nomini o‘zgartirish</button>
          <div className="chips"><span>{all.length} vazifa</span><span>{done} oxirgi ustunda</span><span className={overdue ? 'late' : ''}>{overdue} muddati o‘tgan</span></div>
          {board.owner === user.username && <button className="danger" onClick={removeBoard}>Doskani o‘chirish</button>}
        </div>
        <div className="tb-row">
          <input className="search" placeholder="Vazifa qidirish" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className={late ? 'tog on' : 'tog'} onClick={() => setLate(!late)}>Muddati o‘tganlar</button>
          <div className="members">
            {board.members.map((m) => <span key={m} className="avatar sm" title={m}>{m[0].toUpperCase()}</span>)}
            <AddForm placeholder="A'zo logini" onAdd={(username) => run(() => api.post(`/boards/${id}/add-member/`, { username }))} />
          </div>
        </div>
        {filtering && <p className="hint">Filtr yoqilgan: kartochkalarni ko‘chirib bo‘lmaydi.</p>}
        {error && <p className="error">{error}</p>}
      </div>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="columns">
          {board.columns.map((c, i) => <Column key={c.id} column={c} index={i} run={run} onOpen={setSelected} match={match} filtering={filtering} />)}
          <div className="column new">
            <AddForm placeholder="Yangi ustun" onAdd={(title) => run(() => api.post('/columns/', { board: board.id, title }))} />
          </div>
        </div>
      </DragDropContext>
      {selected && <TaskModal task={selected} run={run} onClose={() => setSelected(null)} />}
    </>
  )
}
