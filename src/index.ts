import confetti from "canvas-confetti"

type Task = {
  id: string
  title: string
  completed: boolean
  createdAt: Date
}

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`

const loadTasks = (): Task[] => {
  const taskJSON = localStorage.getItem("TASKS")
  if (!taskJSON) return []
  const raw: any[] = JSON.parse(taskJSON)
  return raw.map(t => ({ ...t, id: t.id ?? generateId() }))
}

const saveTasks = () => {
  localStorage.setItem("TASKS", JSON.stringify(tasks))
}

const updateTaskCount = () => {
  const total = tasks.length
  const remaining = tasks.filter(t => !t.completed).length
  const completed = total - remaining

  if (taskCount) {
    taskCount.textContent = total === 0
      ? "No tasks yet"
      : `${remaining} remaining · ${completed} done`
  }
  if (emptyState) {
    emptyState.style.display = total === 0 ? "block" : "none"
  }
}

const addListItem = (task: Task) => {
  const item = document.createElement("li")
  item.className = "task-item" + (task.completed ? " completed" : "")

  const label = document.createElement("label")
  label.className = "task-label"

  const checkbox = document.createElement("input")
  checkbox.type = "checkbox"
  checkbox.checked = task.completed
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked
    item.classList.toggle("completed", task.completed)
    if (task.completed) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } })
    }
    saveTasks()
    updateTaskCount()
  })

  const span = document.createElement("span")
  span.className = "task-text"
  span.textContent = task.title

  label.append(checkbox, span)

  const deleteBtn = document.createElement("button")
  deleteBtn.className = "delete-btn"
  deleteBtn.textContent = "✕"
  deleteBtn.title = "Delete task"
  deleteBtn.type = "button"
  deleteBtn.addEventListener("click", () => {
    tasks = tasks.filter(t => t.id !== task.id)
    saveTasks()
    item.remove()
    updateTaskCount()
  })

  item.append(label, deleteBtn)
  list?.append(item)
}

const list = document.querySelector<HTMLUListElement>("#list")
const form = document.getElementById("form") as HTMLFormElement | null
const clearBtn = document.getElementById("clear")
const input = document.querySelector<HTMLInputElement>("#input")
const taskCount = document.getElementById("task-count")
const emptyState = document.getElementById("empty-state")

let tasks: Task[] = loadTasks()
tasks.forEach(task => addListItem(task))
updateTaskCount()

form?.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault()
  if (!input?.value.trim()) return

  const newTask: Task = {
    id: generateId(),
    title: input.value.trim(),
    completed: false,
    createdAt: new Date(),
  }
  tasks.push(newTask)
  saveTasks()
  addListItem(newTask)
  updateTaskCount()
  input.value = ""
})

clearBtn?.addEventListener("click", () => {
  tasks = []
  saveTasks()
  if (list) list.innerHTML = ""
  updateTaskCount()
})
