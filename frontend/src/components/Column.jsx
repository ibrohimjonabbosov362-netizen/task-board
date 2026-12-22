import { Droppable, Draggable } from '@hello-pangea/dnd'
import api from '../api/client'
import AddForm from './AddForm'

export default function Column({ column, run, onOpen }) {
  const remove = (url, name) => window.confirm(`"${name}" o‘chirilsinmi?`) && run(() => api.delete(url))

  return (
    <section className="column">
      <h2>{column.title} <small>{column.tasks.length}</small>
        <button className="x" aria-label="Ustunni o‘chirish" onClick={() => remove(`/columns/${column.id}/`, column.title)}>×</button>
      </h2>
      <Droppable droppableId={String(column.id)}>
        {(p, s) => (
          <div ref={p.innerRef} {...p.droppableProps} className={s.isDraggingOver ? 'list over' : 'list'}>
            {column.tasks.map((t, i) => (
              <Draggable key={t.id} draggableId={String(t.id)} index={i}>
                {(d) => (
                  <article ref={d.innerRef} {...d.draggableProps} {...d.dragHandleProps} className="card" onClick={() => onOpen(t)}>
                    <span>{t.title}</span>
                    <button className="x" aria-label="Vazifani o‘chirish" onClick={(e) => { e.stopPropagation(); remove(`/tasks/${t.id}/`, t.title) }}>×</button>
                    {t.due_date && <time>{t.due_date}</time>}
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
