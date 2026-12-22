import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DragDropContext } from '@hello-pangea/dnd'
import api from '../api/client'
import { getErrorMessage } from '../api/errors'
import Column from '../components/Column'
import AddForm from '../components/AddForm'
import TaskModal from '../components/TaskModal'

export default function BoardPage() {
  const { id } = useParams()
  const [board, setBoard] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => setBoard((await api.get(`/boards/${id}/`)).data), [id])
  useEffect(() => { load().catch((e) => setError(getErrorMessage(e))) }, [load])

  // So'rovni bajaradi, keyin doskani qayta yuklaydi
  const run = async (request) => {
    try { setError(''); await request(); await load(); return true }
    catch (e) { setError(getErrorMessage(e)); return false }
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
    } catch (e) {
      setBoard(previous)
      setError(getErrorMessage(e))
    }
  }

  return (
    <>
      <header><Link to="/">Doskalarim</Link><strong>{board?.title}</strong></header>
      {error && <p className="error bar">{error}</p>}
      {!board && !error && <p className="note">Yuklanmoqda...</p>}
      {board && (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="columns">
            {board.columns.map((c) => <Column key={c.id} column={c} run={run} onOpen={setSelected} />)}
            <div className="column new">
              <AddForm placeholder="Yangi ustun" onAdd={(title) => run(() => api.post('/columns/', { board: board.id, title }))} />
            </div>
          </div>
        </DragDropContext>
      )}
      {selected && <TaskModal task={selected} run={run} onClose={() => setSelected(null)} />}
    </>
  )
}
