import { Droppable, Draggable } from '@hello-pangea/dnd'
import api from '../api/client'
import AddForm from './AddForm'

const COLORS = ['#5b8def', '#f0a020', '#26a97a']

export default function Column({ column, index, run, onOpen, match, filtering }) {
  const today = new Date().toISOString().slice(0, 10)
  const shown = column.tasks.filter(match)
  const rename = () => {
    const title = window.prompt('Ustun nomi', column.title)?.trim()
    if (title && title !== column.title) run(() => api.patch(`/columns/${column.id}/`, { title }))
  }
  const remove = (url, name) => window.confirm(`"${name}" o‘chirilsinmi?`) && run(() => api.delete(url))

  return (
    <section className="column" style={{ '--c': COLORS[index % COLORS.length] }}>
      <h2><i className="dot" /><span className="ctitle" title="Nomini o‘zgartirish: ikki marta bosing" onDoubleClick={rename}>{column.title}</span><span className="count">{column.tasks.length}</span>
        <button className="x" aria-label="Ustunni o‘chirish" onClick={() => remove(`/columns/${column.id}/`, column.title)}>×</button>
      </h2>
      <Droppable droppableId={String(column.id)}>
        {(p, s) => (
          <div ref={p.innerRef} {...p.droppableProps} className={s.isDraggingOver ? 'list over' : 'list'}>
            {shown.map((t, i) => (
              <Draggable key={t.id} draggableId={String(t.id)} index={i} isDragDisabled={filtering}>
                {(d, ds) => (
                  <article ref={d.innerRef} {...d.draggableProps} {...d.dragHandleProps} className={ds.isDragging ? 'card lift' : 'card'} onClick={() => onOpen(t)}>
                    <span>{t.title}</span>
                    <button className="x" aria-label="Vazifani o‘chirish" onClick={(e) => { e.stopPropagation(); remove(`/tasks/${t.id}/`, t.title) }}>×</button>
                    {t.due_date && <time className={t.due_date < today ? 'due late' : 'due'}>{t.due_date}</time>}
                  </article>
                )}
              </Draggable>
            ))}
            {p.placeholder}
          </div>
        )}
      </Droppable>
      <AddForm placeholder="Yangi vazifa" onAdd={(title) => run(() => api.post('/tasks/', { column: column.id, title }))} />
    </section>
  )
}
