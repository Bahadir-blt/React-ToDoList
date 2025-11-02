import React, { useState, useEffect } from 'react'

export default function TaskEditor({ initial = {}, onSave, onCancel }) {
  const [title, setTitle] = useState(initial.title || '')
  const [description, setDescription] = useState(initial.description || '')
  const [dueDate, setDueDate] = useState(initial.dueDate ? initial.dueDate.slice(0,10) : '')
  const [tags, setTags] = useState((initial.tags || []).join(' '))
  const [priority, setPriority] = useState(initial.priority || 'medium')

  useEffect(() => {
    setTitle(initial.title || '')
    setDescription(initial.description || '')
    setDueDate(initial.dueDate ? initial.dueDate.slice(0,10) : '')
    setTags((initial.tags || []).join(' '))
    setPriority(initial.priority || 'medium')
  }, [initial])

  const submit = (e) => {
    e.preventDefault()
    const tagList = tags.split(/\s+/).filter(Boolean).map(t => t.replace(/^#/, ''))
    onSave({
      ...initial,
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      tags: tagList,
      priority
    })
  }

  return (
    <form className="editor" onSubmit={submit}>
      <input autoFocus required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Başlık" />
      <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Açıklama (isteğe bağlı)" rows={3} />
      <div className="row">
        <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} />
        <input value={tags} onChange={e=>setTags(e.target.value)} placeholder="#tag1 #tag2" />
        <select value={priority} onChange={e=>setPriority(e.target.value)}>
          <option value="low">Düşük</option>
          <option value="medium">Orta</option>
          <option value="high">Yüksek</option>
        </select>
      </div>
      <div className="row actions">
        <button type="submit" className="btn">Kaydet</button>
        <button type="button" className="btn ghost" onClick={onCancel}>İptal</button>
      </div>
    </form>
  )
}
