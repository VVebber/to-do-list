'use strict';

const storageKey = 'todo-list.tasks.v1';
const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const list = document.querySelector('#tasks');
const empty = document.querySelector('#empty');
const progress = document.querySelector('#progress');
const storageWarning = document.querySelector('#storage-warning');
const tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved)
      ? saved.filter(task => task && typeof task.title === 'string' && typeof task.done === 'boolean')
      : [];
  } catch {
    storageWarning.hidden = false;
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageWarning.hidden = true;
  } catch {
    storageWarning.hidden = false;
  }
}

function updateStatus() {
  const completed = tasks.filter(task => task.done).length;
  progress.textContent = `Выполнено ${completed} из ${tasks.length}`;
  empty.hidden = tasks.length > 0;
}

function appendTask(task) {
  const item = document.createElement('li');
  item.className = 'task';

  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.done;
  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    saveTasks();
    updateStatus();
  });

  const text = document.createElement('span');
  text.textContent = task.title;
  label.append(checkbox, text);

  const remove = document.createElement('button');
  remove.className = 'delete';
  remove.type = 'button';
  remove.textContent = '×';
  remove.setAttribute('aria-label', `Удалить задачу «${task.title}»`);
  remove.addEventListener('click', () => {
    const neighbor = item.nextElementSibling || item.previousElementSibling;
    tasks.splice(tasks.indexOf(task), 1);
    item.remove();
    saveTasks();
    updateStatus();
    (neighbor?.querySelector('.delete') || titleInput).focus();
  });

  item.append(label, remove);
  list.append(item);
}

titleInput.addEventListener('input', () => titleInput.setCustomValidity(''));

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity('Введите название задачи.');
    titleInput.reportValidity();
    return;
  }

  const task = { title, done: false };
  tasks.push(task);
  appendTask(task);
  saveTasks();
  updateStatus();
  form.reset();
  titleInput.focus();
});

tasks.forEach(appendTask);
updateStatus();
