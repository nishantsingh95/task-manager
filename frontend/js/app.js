/**
 * Task Manager — Frontend
 * Responsive UI with toasts, animations, quick status change, character count.
 */

const API_BASE = (typeof window !== 'undefined' && window.location.origin)
  ? `${window.location.origin}/api`
  : 'http://localhost:3000/api';

const form = document.getElementById('task-form');
const formTitleEl = document.getElementById('form-title');
const formSection = document.getElementById('form-section');
const taskIdInput = document.getElementById('task-id');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const statusSelect = document.getElementById('status');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const charCountEl = document.getElementById('char-count');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error-message');
const emptyState = document.getElementById('empty-state');
const toastEl = document.getElementById('toast');

const STATUS_LABELS = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };

/**
 * Toast notification
 */
function toast(message, type = 'success') {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.className = 'toast show ' + (type === 'error' ? 'error' : 'success');
  clearTimeout(toastEl._tid);
  toastEl._tid = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2800);
}

/**
 * Show/hide loading and error states
 */
function setLoading(show) {
  loadingEl.style.display = show ? 'flex' : 'none';
  if (show) errorEl.style.display = 'none';
}

function setError(message) {
  errorEl.textContent = message || 'Something went wrong.';
  errorEl.style.display = message ? 'block' : 'none';
}

/**
 * Character count for title
 */
function updateCharCount() {
  const len = (titleInput.value || '').length;
  charCountEl.textContent = `${len} / 200`;
  if (len > 180) charCountEl.style.color = 'var(--warning)';
  else charCountEl.style.color = '';
}

titleInput.addEventListener('input', updateCharCount);
titleInput.addEventListener('focus', updateCharCount);

/**
 * API helpers
 */
async function api(endpoint, options = {}) {
  const url = `${API_BASE}/tasks${endpoint}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = res.ok ? await res.json().catch(() => ({})) : await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data;
}

async function getTasks() {
  return api('');
}

async function getTask(id) {
  return api(`/${id}`);
}

async function createTask(body) {
  return api('', { method: 'POST', body: JSON.stringify(body) });
}

async function updateTask(id, body) {
  return api(`/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

async function deleteTask(id) {
  return api(`/${id}`, { method: 'DELETE' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Render a single task card (with quick status change)
 */
function renderTask(task, index = 0) {
  const li = document.createElement('li');
  li.className = 'task-card' + (task.status === 'done' ? ' done' : '');
  li.dataset.id = task._id;
  li.style.animationDelay = `${index * 0.05}s`;

  const statusLabel = STATUS_LABELS[task.status] || task.status;

  li.innerHTML = `
    <div class="task-header">
      <span class="task-title">${escapeHtml(task.title)}</span>
    </div>
    <div class="task-meta">
      <select class="btn-status ${task.status}" data-id="${task._id}" aria-label="Change status">
        <option value="todo" ${task.status === 'todo' ? 'selected' : ''}>To Do</option>
        <option value="in-progress" ${task.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
        <option value="done" ${task.status === 'done' ? 'selected' : ''}>Done</option>
      </select>
    </div>
    ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
    <div class="task-actions">
      <button type="button" class="btn btn-sm btn-secondary edit-btn" data-id="${task._id}">Edit</button>
      <button type="button" class="btn btn-sm btn-danger delete-btn" data-id="${task._id}">Delete</button>
    </div>
  `;

  const statusDropdown = li.querySelector('.btn-status');
  statusDropdown.addEventListener('change', (e) => handleQuickStatusChange(task._id, e.target.value));

  li.querySelector('.edit-btn').addEventListener('click', () => fillFormForEdit(task._id));
  li.querySelector('.delete-btn').addEventListener('click', () => handleDelete(task._id));

  return li;
}

/**
 * Quick status change from card dropdown
 */
async function handleQuickStatusChange(id, status) {
  setError('');
  try {
    await updateTask(id, { status });
    const card = taskList.querySelector(`[data-id="${id}"]`);
    if (card) {
      card.classList.toggle('done', status === 'done');
      card.querySelector('.btn-status').value = status;
      card.querySelector('.btn-status').className = `btn-status ${status}`;
    }
    toast('Status updated');
  } catch (err) {
    setError(err.message);
    toast(err.message, 'error');
  }
}

/**
 * Load and display all tasks
 */
async function loadTasks() {
  setLoading(true);
  setError('');
  try {
    const tasks = await getTasks();
    taskList.innerHTML = '';
    tasks.forEach((task, i) => taskList.appendChild(renderTask(task, i)));
    taskCount.textContent = tasks.length === 1 ? '1 task' : `${tasks.length} tasks`;
    emptyState.style.display = tasks.length ? 'none' : 'block';
  } catch (err) {
    setError(err.message);
    taskList.innerHTML = '';
    taskCount.textContent = '0 tasks';
    emptyState.style.display = 'block';
    toast(err.message, 'error');
  } finally {
    setLoading(false);
  }
}

/**
 * Animate card removal then delete from DOM
 */
function removeCardWithAnimation(id) {
  const card = taskList.querySelector(`[data-id="${id}"]`);
  if (!card) return;
  card.classList.add('removing');
  card.addEventListener('animationend', () => {
    card.remove();
    const remaining = taskList.querySelectorAll('.task-card').length;
    taskCount.textContent = remaining === 1 ? '1 task' : `${remaining} tasks`;
    if (remaining === 0) emptyState.style.display = 'block';
  }, { once: true });
}

function resetForm() {
  taskIdInput.value = '';
  formTitleEl.textContent = 'Add Task';
  submitBtn.textContent = 'Add Task';
  cancelBtn.style.display = 'none';
  titleInput.value = '';
  descriptionInput.value = '';
  statusSelect.value = 'todo';
  updateCharCount();
}

async function fillFormForEdit(id) {
  setError('');
  try {
    const task = await getTask(id);
    taskIdInput.value = task._id;
    formTitleEl.textContent = 'Edit Task';
    submitBtn.textContent = 'Save';
    cancelBtn.style.display = 'inline-block';
    titleInput.value = task.title;
    descriptionInput.value = task.description || '';
    statusSelect.value = task.status;
    updateCharCount();
    titleInput.focus();
    formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    setError(err.message);
    toast(err.message, 'error');
  }
}

async function handleSubmit(e) {
  e.preventDefault();
  const id = taskIdInput.value.trim();
  const title = titleInput.value.trim();
  if (!title) return;

  setError('');
  submitBtn.disabled = true;

  try {
    const body = {
      title,
      description: descriptionInput.value.trim(),
      status: statusSelect.value,
    };
    if (id) {
      await updateTask(id, body);
      toast('Task updated');
    } else {
      await createTask(body);
      toast('Task added');
    }
    resetForm();
    await loadTasks();
  } catch (err) {
    setError(err.message);
    toast(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
}

async function handleDelete(id) {
  if (!confirm('Delete this task?')) return;
  setError('');
  try {
    await deleteTask(id);
    toast('Task deleted');
    if (taskIdInput.value === id) resetForm();
    removeCardWithAnimation(id);
  } catch (err) {
    setError(err.message);
    toast(err.message, 'error');
    await loadTasks();
  }
}

form.addEventListener('submit', handleSubmit);
cancelBtn.addEventListener('click', () => {
  resetForm();
  setError('');
});

// Initial load
updateCharCount();
loadTasks();
