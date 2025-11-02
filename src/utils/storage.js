const KEY = 'unique_todo_v1'
export const loadTasks = () => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    console.error('loadTasks error', e)
    return []
  }
}
export const saveTasks = (tasks) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks))
  } catch (e) {
    console.error('saveTasks error', e)
  }
}
