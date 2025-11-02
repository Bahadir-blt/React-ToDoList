import React from 'react'

export default function TaskItem({ task, onToggle, onEdit, onDelete, dragHandlers }) {
  const due = task.dueDate ? new Date(task.dueDate) : null
  const dueStr = due ? due.toLocaleDateString() : null

  return (
    <article className={"task" + (task.done ? ' done' : '')}
      draggable
      onDragStart={(e)=>dragHandlers.onDragStart(e, task.id)}
      onDragOver={(e)=>dragHandlers.onDragOver(e, task.id)}
      onDrop={(e)=>dragHandlers.onDrop(e, task.id)}
    >
      <label className="check">
        <input type="checkbox" checked={task.done} onChange={()=>onToggle(task.id)} />
        <span></span>
      </label>
      <div className="task-body">
        <div className="task-top">
          <h3>{task.title}</h3>
          <div className="meta">
            {task.priority === 'high' && <span className="prio high">!!!</span>}
            {task.priority === 'medium' && <span className="prio med">!!</span>}
          </div>
        </div>
        {task.description && <p className="desc">{task.description}</p>}
        <div className="task-foot">
          <div className="tags">
            {task.tags?.map(t=> <span key={t} className="tag">#{t}</span>)}
          </div>
          <div className="right">
            {dueStr && <time>{dueStr}</time>}
            <button className="link" onClick={()=>onEdit(task)}>Düzenle</button>
            <button className="link danger" onClick={()=>onDelete(task.id)}>Sil</button>
          </div>
        </div>
      </div>
    </article>
  )
}
