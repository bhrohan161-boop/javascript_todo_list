// DOM Elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const clearCompleted = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");

// State
let tasks = [];
let currentFilter = "all";

// Load initial tasks from localStorage
try {
    const saved = localStorage.getItem("tasks");
    tasks = saved ? JSON.parse(saved) : [];
} catch (error) {
    tasks = [];
    localStorage.removeItem("tasks");
}

// Save tasks to localStorage
function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (e) {
        console.error("Failed to save to localStorage:", e);
    }
}

// Update remaining active count & Clear Completed button state
function updateTaskCount() {
    const activeTasks = tasks.filter(task => !task.completed).length;
    const completedTasks = tasks.filter(task => task.completed).length;

    taskCount.textContent = `${activeTasks} ${activeTasks === 1 ? "task" : "tasks"} left`;

    if (clearCompleted) {
        clearCompleted.style.visibility = completedTasks > 0 ? "visible" : "hidden";
        clearCompleted.textContent = `Clear Completed (${completedTasks})`;
    }
}

// Render tasks list
function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;
    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        const emptyState = document.createElement("li");
        emptyState.className = "empty-state";
        let message = "No tasks yet! Add one above ✍️";
        if (currentFilter === "active") message = "No active tasks left! 🎉";
        if (currentFilter === "completed") message = "No completed tasks yet ⏳";
        emptyState.innerHTML = `<p>${message}</p>`;
        taskList.appendChild(emptyState);
    } else {
        filteredTasks.forEach(task => {
            const li = document.createElement("li");
            li.className = `task-item ${task.completed ? "completed" : ""}`;
            li.dataset.id = task.id;

            li.innerHTML = `
                <label class="checkbox-container">
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        data-id="${task.id}"
                        ${task.completed ? "checked" : ""}
                        aria-label="Mark task as complete"
                    >
                    <span class="custom-checkbox"></span>
                </label>

                <span class="task-text" data-id="${task.id}" title="Click to edit">${escapeHtml(task.text)}</span>

                <div class="task-actions">
                    <button class="edit-btn" data-id="${task.id}" title="Edit task" aria-label="Edit task">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="delete-btn" data-id="${task.id}" title="Delete task" aria-label="Delete task">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                    </button>
                </div>
            `;

            taskList.appendChild(li);
        });
    }

    updateTaskCount();
}

// Helper to escape HTML characters
function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

// Add a new task
function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        taskInput.classList.add("shake-error");
        taskInput.focus();
        setTimeout(() => {
            taskInput.classList.remove("shake-error");
        }, 500);
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask); // Add to top
    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
}

// Edit a task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const li = taskList.querySelector(`li[data-id="${id}"]`);
    if (!li) return;

    const textSpan = li.querySelector(".task-text");
    const originalText = task.text;

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = originalText;

    textSpan.replaceWith(editInput);
    editInput.focus();
    editInput.setSelectionRange(editInput.value.length, editInput.value.length);

    function finishEdit() {
        const newText = editInput.value.trim();
        if (newText && newText !== originalText) {
            task.text = newText;
            saveTasks();
        }
        renderTasks();
    }

    editInput.addEventListener("blur", finishEdit);
    editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            finishEdit();
        } else if (e.key === "Escape") {
            renderTasks();
        }
    });
}

// Event Listeners

// Add task on button click
addTaskBtn.addEventListener("click", addTask);

// Add task on pressing Enter
taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        addTask();
    }
});

// List interaction (checkbox toggle, delete, edit)
taskList.addEventListener("click", (e) => {
    const target = e.target;
    
    // Checkbox toggle
    const checkbox = target.closest(".task-checkbox");
    if (checkbox) {
        const id = Number(checkbox.dataset.id);
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        }
        return;
    }

    // Delete button
    const deleteBtn = target.closest(".delete-btn");
    if (deleteBtn) {
        const id = Number(deleteBtn.dataset.id);
        const li = taskList.querySelector(`li[data-id="${id}"]`);
        if (li) {
            li.classList.add("fade-out");
            setTimeout(() => {
                tasks = tasks.filter(t => t.id !== id);
                saveTasks();
                renderTasks();
            }, 200);
        }
        return;
    }

    // Edit button
    const editBtn = target.closest(".edit-btn");
    if (editBtn) {
        const id = Number(editBtn.dataset.id);
        editTask(id);
        return;
    }
});

// Double-click on text to edit
taskList.addEventListener("dblclick", (e) => {
    const textSpan = e.target.closest(".task-text");
    if (textSpan) {
        const id = Number(textSpan.dataset.id);
        editTask(id);
    }
});

// Filter buttons
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

// Clear completed tasks
clearCompleted.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});

// Initial Render
renderTasks();
