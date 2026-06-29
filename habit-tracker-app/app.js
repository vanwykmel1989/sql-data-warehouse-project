const STORAGE_KEY = "habit-tracker-habits";
const DAYS_SHOWN = 7;

const habitList = document.getElementById("habit-list");
const emptyState = document.getElementById("empty-state");
const addHabitForm = document.getElementById("add-habit-form");
const habitNameInput = document.getElementById("habit-name-input");
const habitItemTemplate = document.getElementById("habit-item-template");

let habits = loadHabits();

function loadHabits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHabits() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function todayKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}

function dayLabel(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2);
}

function computeStreak(habit) {
  let streak = 0;
  let offset = 0;
  if (!habit.completedDates.includes(todayKey(0))) {
    offset = 1;
  }
  while (habit.completedDates.includes(todayKey(offset))) {
    streak++;
    offset++;
  }
  return streak;
}

function render() {
  habitList.innerHTML = "";
  emptyState.style.display = habits.length === 0 ? "block" : "none";

  habits.forEach((habit) => {
    const node = habitItemTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.id = habit.id;
    node.querySelector(".habit-name").textContent = habit.name;

    const streak = computeStreak(habit);
    node.querySelector(".habit-streak").textContent =
      streak > 0 ? `🔥 ${streak} day streak` : "No streak yet";

    const daysContainer = node.querySelector(".habit-days");
    for (let offset = DAYS_SHOWN - 1; offset >= 0; offset--) {
      const key = todayKey(offset);
      const cell = document.createElement("div");
      cell.className = "day-cell";
      cell.textContent = dayLabel(offset);
      cell.dataset.date = key;
      if (offset === 0) cell.classList.add("today");
      if (habit.completedDates.includes(key)) cell.classList.add("done");
      cell.addEventListener("click", () => toggleDay(habit.id, key));
      daysContainer.appendChild(cell);
    }

    node
      .querySelector(".delete-btn")
      .addEventListener("click", () => deleteHabit(habit.id));

    habitList.appendChild(node);
  });
}

function addHabit(name) {
  habits.push({
    id: crypto.randomUUID(),
    name,
    completedDates: [],
  });
  saveHabits();
  render();
}

function deleteHabit(id) {
  habits = habits.filter((h) => h.id !== id);
  saveHabits();
  render();
}

function toggleDay(habitId, dateKey) {
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;
  const idx = habit.completedDates.indexOf(dateKey);
  if (idx === -1) {
    habit.completedDates.push(dateKey);
  } else {
    habit.completedDates.splice(idx, 1);
  }
  saveHabits();
  render();
}

addHabitForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = habitNameInput.value.trim();
  if (!name) return;
  addHabit(name);
  habitNameInput.value = "";
  habitNameInput.focus();
});

render();
