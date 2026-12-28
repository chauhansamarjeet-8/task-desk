const key = "task-desk-v1";
const form = document.querySelector("#form");
const input = document.querySelector("#input");
const list = document.querySelector("#tasks");
const filters = document.querySelectorAll("[data-filter]");
const error = document.querySelector("#error");
let tasks = [];
let filter = "all";
try {
  const saved = JSON.parse(localStorage.getItem(key) || "[]");
  if (Array.isArray(saved)) tasks = saved.filter(t => t && typeof t.text === "string" && typeof t.done === "boolean");
} catch { error.textContent = "Saved tasks could not be loaded."; }
document.querySelector("#date").textContent = new Intl.DateTimeFormat(undefined, {weekday:"long", month:"short", day:"numeric"}).format(new Date());
function save() {
  try { localStorage.setItem(key, JSON.stringify(tasks)); error.textContent = ""; }
  catch { error.textContent = "Could not save tasks in this browser."; }
}
function render() {
  list.replaceChildren();
  const visible = tasks.filter(t => filter === "all" || (filter === "done" ? t.done : !t.done));
  visible.forEach(task => {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " completed" : "");
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox"; check.checked = task.done;
    const text = document.createElement("span"); text.textContent = task.text;
    check.addEventListener("change", () => { task.done = check.checked; save(); render(); });
    label.append(check, text);
    const del = document.createElement("button");
    del.className = "delete"; del.type = "button"; del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + task.text);
    del.addEventListener("click", () => { tasks = tasks.filter(t => t !== task); save(); render(); });
    li.append(label, del); list.append(li);
  });
  document.querySelector("#count").textContent = `${tasks.filter(t => t.done).length} / ${tasks.length} done`;
  const empty = document.querySelector("#empty");
  empty.hidden = visible.length > 0;
  empty.textContent = tasks.length ? "No tasks in this view." : "No tasks yet. Add one above.";
  filters.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({text, done:false}); input.value = ""; filter = "all"; save(); render(); input.focus();
});
filters.forEach(b => b.addEventListener("click", () => { filter = b.dataset.filter; render(); }));
render();
