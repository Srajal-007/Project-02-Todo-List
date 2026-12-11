const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const taskCounter = document.getElementById("task-counter");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

let tasks = load();
let currentFilter = "all";

// 1. Safe load from localStorage using try/catch
function load() {
  try {
    const rawData = localStorage.getItem("tasks");
    const parsed = JSON.parse(rawData);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

// 2. Save state array to localStorage
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// 3. Rebuild the DOM list from tasks array
function render() {
  todoList.innerHTML = "";

  const visibleTasks = tasks.filter((t) => {
    if (currentFilter === "active") return !t.done;
    if (currentFilter === "done") return t.done;
    return true;
  });

  if (visibleTasks.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "empty-state";
    emptyLi.textContent = "No tasks found.";
    todoList.appendChild(emptyLi);
  } else {
    visibleTasks.forEach((t) => {
      const li = document.createElement("li");
      li.dataset.id = t.id;
      li.className = t.done ? "todo-item done" : "todo-item";

      const leftGroup = document.createElement("div");
      leftGroup.className = "todo-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = t.done;
      checkbox.dataset.action = "toggle";

      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = t.text; // Safe against HTML injection

      leftGroup.append(checkbox, span);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-btn";
      delBtn.textContent = "Delete";
      delBtn.dataset.action = "delete";

      li.append(leftGroup, delBtn);
      todoList.appendChild(li);
    });
  }

  const remaining = tasks.filter((t) => !t.done).length;
  taskCounter.textContent = `${remaining} left`;
}

// 4. Add new task on form submit
todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text: text,
    done: false
  });

  todoInput.value = "";
  save();
  render();
});

// 5. Event delegation on parent list for toggle & delete
todoList.addEventListener("click", (e) => {
  const action = e.target.dataset.action;
  if (!action) return;

  const listItem = e.target.closest("li");
  if (!listItem) return;

  const id = Number(listItem.dataset.id);

  if (action === "delete") {
    tasks = tasks.filter((t) => t.id !== id);
  } else if (action === "toggle") {
    tasks.forEach((t) => {
      if (t.id === id) t.done = !t.done;
    });
  }

  save();
  render();
});

// 6. Filter buttons (All / Active / Done)
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// 7. Clear completed tasks
clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  save();
  render();
});

// Initial render on startup
render();