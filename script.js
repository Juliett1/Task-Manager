const STORAGE_KEY = 'taskManager_tasks';

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');

let tasks = [];
let undoTimeout = null;
let lastDeletedTask = null;
let lastDeletedIndex = null;

function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    tasks = data ? JSON.parse(data) : [];
  } catch {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  totalCount.textContent = total;
  completedCount.textContent = done;
}

function render() {
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No tasks yet. Add one above!';
    taskList.appendChild(li);
  } else {
    tasks.forEach((task, index) => {
      const li = document.createElement('li');
      li.className = 'task' + (task.done ? ' done' : '');

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-check';
      checkbox.checked = task.done;
      checkbox.addEventListener('change', () => toggleTask(index));

      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.text;

      const delBtn = document.createElement('button');
      delBtn.className = 'task-delete';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => deleteTask(index));

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(delBtn);
      taskList.appendChild(li);
    });
  }

  updateStats();
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({ text, done: false });
  saveTasks();
  render();
  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  saveTasks();
  render();
}

function deleteTask(index) {
  lastDeletedTask = tasks[index];
  lastDeletedIndex = index;
  tasks.splice(index, 1);
  saveTasks();
  render();
  showUndoToast();
  taskInput.focus();
}

function undoDelete() {
  if (lastDeletedTask === null || lastDeletedIndex === null) return;
  tasks.splice(lastDeletedIndex, 0, lastDeletedTask);
  lastDeletedTask = null;
  lastDeletedIndex = null;
  clearTimeout(undoTimeout);
  hideUndoToast();
  saveTasks();
  render();
}

function dismissPopup() {
  lastDeletedTask = null;
  lastDeletedIndex = null;
  clearTimeout(undoTimeout);
  hideUndoToast();
}

function showUndoToast() {
  const overlay = document.getElementById('undoOverlay');
  overlay.classList.add('visible');
  clearTimeout(undoTimeout);
  undoTimeout = setTimeout(() => {
    lastDeletedTask = null;
    lastDeletedIndex = null;
    hideUndoToast();
  }, 4000);
}

function hideUndoToast() {
  const overlay = document.getElementById('undoOverlay');
  overlay.classList.remove('visible');
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});
document.getElementById('undoBtn').addEventListener('click', undoDelete);
document.getElementById('dismissBtn').addEventListener('click', dismissPopup);
document.getElementById('undoOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) dismissPopup();
});

loadTasks();
render();
