const STORAGE_KEY = 'todo-tasks-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const counter = document.getElementById('counter');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterButtons = Array.from(document.querySelectorAll('.filters .chip'));
const sortSelect = document.getElementById('sort-select');

let tasks = load();
let currentFilter = 'all';    
let currentSort = 'default';   

const uid = () =>
  (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function pluralizePL(n, forms) {
  const abs = Math.abs(n);
  if (abs === 1) return forms[0];
  const mod10 = abs % 10, mod100 = abs % 100;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return forms[1];
  return forms[2];
}
function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
}

function render() {
  let visible = tasks.filter(t => {
    if (currentFilter === 'active') return !t.done;
    if (currentFilter === 'completed') return t.done;
    return true;
  });

  if (currentSort === 'activeFirst') {
    visible = [...visible].sort((a, b) => Number(a.done) - Number(b.done));
  } else if (currentSort === 'newest') {
    visible = [...visible].sort((a, b) => b.createdAt - a.createdAt);
  } else {
    visible = [...visible].sort((a, b) => a.createdAt - b.createdAt);
  }

  list.innerHTML = '';
  if (visible.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.role = 'status';
    empty.textContent = 'Brak zadań. Dodaj pierwsze powyżej!';
    list.appendChild(empty);
  } else {
    for (const t of visible) {
      const li = document.createElement('li');
      li.className = 'todo-item' + (t.done ? ' is-completed' : '');
      li.dataset.id = t.id;
      li.setAttribute('role', 'listitem');

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = t.done;
      checkbox.ariaLabel = t.done ? 'Oznaczone jako ukończone' : 'Oznacz jako ukończone';

      const text = document.createElement('div');
      text.className = 'todo-text';
      const content = document.createElement('span');
      content.className = 'content';
      content.textContent = t.text;
      const small = document.createElement('small');
      small.textContent = `Dodano: ${formatDate(t.createdAt)}`;
      text.append(content, small);

      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.type = 'button';
      delBtn.dataset.action = 'delete';
      delBtn.title = 'Usuń zadanie';
      delBtn.setAttribute('aria-label', 'Usuń zadanie');
      delBtn.textContent = 'Usuń';

      li.append(checkbox, text, delBtn);
      list.appendChild(li);
    }
  }

  const total = tasks.length;
  const completed = tasks.filter(t => t.done).length;
  const totalLabel = pluralizePL(total, ['zadanie', 'zadania', 'zadań']);
  const compLabel = pluralizePL(completed, ['ukończone', 'ukończone', 'ukończonych']);
  counter.textContent = `${total} ${totalLabel} • ${completed} ${compLabel}`;

  clearCompletedBtn.disabled = completed === 0;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = (input.value || '').trim();
  if (!text) return;
  tasks.push({
    id: uid(),
    text,
    done: false,
    createdAt: Date.now(),
  });
  save();
  input.value = '';
  render();
  input.focus();
});

list.addEventListener('change', (e) => {
  if (e.target.matches('input[type="checkbox"]')) {
    const li = e.target.closest('.todo-item');
    if (!li) return;
    const id = li.dataset.id;
    const t = tasks.find(x => x.id === id);
    if (t) {
      t.done = e.target.checked;
      save();
      render();
    }
  }
});
list.addEventListener('click', (e) => {
  if (e.target.matches('[data-action="delete"]')) {
    const li = e.target.closest('.todo-item');
    if (!li) return;
    const id = li.dataset.id;
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
  }
});

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

sortSelect.addEventListener('change', () => {
  currentSort = sortSelect.value;
  render();
});

clearCompletedBtn.addEventListener('click', () => {
  const before = tasks.length;
  tasks = tasks.filter(t => !t.done);
  if (tasks.length !== before) {
    save();
    render();
  }
});

render();
