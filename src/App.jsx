import React, { useEffect, useState, useRef } from 'react'
import Header from './components/Header'
import TaskEditor from './components/TaskEditor'
import TaskItem from './components/TaskItem'
import { loadTasks, saveTasks } from './utils/storage'
import { uid } from './utils/id'

function parseQuick(text) {
  // Basit parser: #tag, !high/!medium/!low, today/tomorrow keywords
  const tokens = text.split(/\s+/).filter(Boolean)
  const tags = []
  let priority = 'medium'
  let date = null
  const words = []
  for (let t of tokens) {
    if (t.startsWith('#')) tags.push(t.replace(/^#/, ''))
    else if (t.toLowerCase() === 'today') date = new Date()
    else if (t.toLowerCase() === 'tomorrow') { const d = new Date(); d.setDate(d.getDate()+1); date = d }
    else if (t.startsWith('!')) {
      const p = t.slice(1).toLowerCase()
      if (['high','h','1'].includes(p)) priority = 'high'
      else if (['low','l','3'].includes(p)) priority = 'low'
      else priority = 'medium'
    } else words.push(t)
  }
  return {
    title: words.join(' '),
    tags,
    priority,
    dueDate: date ? date.toISOString() : null
  }
}

export default function App() {
  const [tasks, setTasks] = useState([])
  const [editing, setEditing] = useState(null)
  const [showEditor, setShowEditor] = useState(false)
  const [filterTag, setFilterTag] = useState(null)
  const [query, setQuery] = useState('')
  const [quick, setQuick] = useState('')
  const dragState = useRef({ draggingId: null, overId: null })

  useEffect(()=> {
    setTasks(loadTasks())
  }, [])

  useEffect(()=> {
    saveTasks(tasks)
  }, [tasks])

  const addTask = (data) => {
    const t = {
      id: uid('t_'),
      title: data.title || 'Yeni görev',
      description: data.description || '',
      dueDate: data.dueDate || null,
      tags: data.tags || [],
      priority: data.priority || 'medium',
      done: false,
      createdAt: new Date().toISOString()
    }
    setTasks(prev => [t, ...prev])
  }

  const updateTask = (next) => {
    setTasks(prev => prev.map(p => p.id === next.id ? {...p, ...next} : p))
  }

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const toggleDone = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? {...t, done: !t.done} : t))
  }

  const allTags = Array.from(new Set(tasks.flatMap(t => t.tags || [])))

  const onQuickAdd = (e) => {
    e.preventDefault()
    if (!quick.trim()) return
    const parsed = parseQuick(quick)
    addTask(parsed)
    setQuick('')
  }

  // Drag handlers (simple reordering)
  const onDragStart = (e, id) => {
    dragState.current.draggingId = id
    e.dataTransfer.effectAllowed = 'move'
  }
  const onDragOver = (e, id) => {
    e.preventDefault()
    dragState.current.overId = id
    e.dataTransfer.dropEffect = 'move'
  }
  const onDrop = (e, id) => {
    e.preventDefault()
    const fromId = dragState.current.draggingId
    const toId = id
    if (!fromId || fromId === toId) return
    setTasks(prev => {
      const copy = [...prev]
      const fromIdx = copy.findIndex(x=>x.id===fromId)
      const toIdx = copy.findIndex(x=>x.id===toId)
      if (fromIdx < 0 || toIdx < 0) return copy
      const [item] = copy.splice(fromIdx,1)
      copy.splice(toIdx, 0, item)
      return copy
    })
    dragState.current.draggingId = null
    dragState.current.overId = null
  }

  const filtered = tasks.filter(t => {
    if (filterTag && !(t.tags||[]).includes(filterTag)) return false
    if (query) {
      const q = query.toLowerCase()
      if (!(t.title.toLowerCase().includes(q) || (t.description||'').toLowerCase().includes(q) || (t.tags||[]).join(' ').toLowerCase().includes(q))) return false
    }
    return true
  })

  return (
    <div className="app">
      <Header>
        <form onSubmit={onQuickAdd} className="quick-add">
          <input placeholder='Hızlı ekle: "Süt al"' value={quick} onChange={e=>setQuick(e.target.value)} />
          <button className="btn">Ekle</button>
        </form>
      </Header>

      <div className="layout">
        <aside className="sidebar">
          <div className="panel">
            <h4>Filter</h4>
            <input placeholder="Ara..." value={query} onChange={e=>setQuery(e.target.value)} />
            <h5>Etiketler</h5>
            <div className="tags-list">
              <button className={'chip' + (filterTag===null ? ' active' : '')} onClick={()=>setFilterTag(null)}>Tümü</button>
              {allTags.map(tag=>(
                <button key={tag} className={'chip' + (filterTag===tag ? ' active' : '')} onClick={()=>setFilterTag(tag)}>#{tag}</button>
              ))}
            </div>
          </div>

          <div className="panel">
            <h4>Yeni görev</h4>
            <button className="btn" onClick={()=>{ setEditing(null); setShowEditor(true) }}>El ile ekle</button>
            <p className="muted">Hızlı ekleme ile görev ekleyebilirsiniz.</p>
          </div>

          <div className="panel">
            <h4>İstatistik</h4>
            <p>Toplam: <strong>{tasks.length}</strong></p>
            <p>Tamamlanan: <strong>{tasks.filter(t=>t.done).length}</strong></p>
          </div>
        </aside>

        <main className="main">
          {showEditor && (
            <div className="editor-wrap">
              <TaskEditor
                initial={editing || {}}
                onSave={(data)=> {
                  if (editing) updateTask(data)
                  else addTask(data)
                  setShowEditor(false)
                }}
                onCancel={()=>setShowEditor(false)}
              />
            </div>
          )}

          <section className="tasks">
            {filtered.length === 0 && <div className="empty">Görev yok — yeni bir görev ekleyin.</div>}
            {filtered.map(task=>(
              <TaskItem key={task.id} task={task}
                onToggle={toggleDone}
                onEdit={(t)=>{ setEditing(t); setShowEditor(true) }}
                onDelete={deleteTask}
                dragHandlers={{onDragStart, onDragOver, onDrop}}
              />
            ))}
          </section>
        </main>
      </div>

      <footer className="footer">
        <br /><br />
        <small>ToDoList App - Vite + React İle Tasarlanmıştır • Kaydedilen veriler tarayıcınızda saklanır.</small><br />
        <small>© {new Date().getFullYear()} Bahadır BULUT. Tüm hakları saklıdır.</small>
      </footer>

    </div>
  )
}
