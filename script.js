let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// --- DOM Element References ---
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const darkModeBtn = document.getElementById("darkModeBtn");
const allFilterBtn = document.getElementById("allFilter");
const pendingFilterBtn = document.getElementById("pendingFilter");
const completedFilterBtn = document.getElementById("completedFilter");

// --- Event Listeners ---
addTaskBtn.addEventListener("click", addTask);
searchInput.addEventListener("input", renderTasks);
darkModeBtn.addEventListener("click", toggleDarkMode);

// Filter button event listeners using a helper function for DRYness
const filterButtons = [
    { element: allFilterBtn, filter: "all" },
    { element: pendingFilterBtn, filter: "pending" },
    { element: completedFilterBtn, filter: "completed" }
];

filterButtons.forEach(({ element, filter }) => {
    element.addEventListener("click", () => {
        currentFilter = filter;
        renderTasks();
    });
});

// --- Functions ---

/**
 * Saves the current tasks array to localStorage.
 */
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

/**
 * Adds a new task to the tasks list.
 */
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        // Consider using a more user-friendly UI feedback mechanism instead of alert
        alert("Please enter a task");
        return;
    }

    const newTask = {
        id: Date.now(), // Add a unique ID for easier manipulation
        text: taskText,
        priority: priorityInput.value,
        dueDate: dueDateInput.value,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    resetForm();
    renderTasks();
}

/**
 * Resets the task input form.
 */
function resetForm() {
    taskInput.value = "";
    priorityInput.value = "low"; // Reset to a default value if applicable
    dueDateInput.value = "";
}

/**
 * Toggles the dark mode class on the body.
 */
function toggleDarkMode() {
    document.body.classList.toggle("dark");
}

/**
 * Filters and renders the tasks to the DOM.
 */
function renderTasks() {
    taskList.innerHTML = ""; // Clear existing tasks

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(searchText);
        let matchesFilter = true;

        if (currentFilter === "pending") {
            matchesFilter = !task.completed;
        } else if (currentFilter === "completed") {
            matchesFilter = task.completed;
        }

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = "<li>No tasks found.</li>";
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        if (task.completed) {
            li.classList.add("completed");
        }

        li.innerHTML = `
            <strong>${task.text}</strong><br>
            Priority: ${task.priority}<br>
            Due Date: ${task.dueDate || "Not Set"}<br>
            Status: ${task.completed ? "Completed" : "Pending"}
            <br><br>
        `;

        // Using addEventListener for better event handling
        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.addEventListener("click", () => toggleTask(task.id)); // Use task ID

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id)); // Use task ID

        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}

/**
 * Toggles the completion status of a task.
 * @param {number} taskId - The ID of the task to toggle.
 */
function toggleTask(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
    }
}

/**
 * Deletes a task from the tasks list.
 * @param {number} taskId - The ID of the task to delete.
 */
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
}

// --- Initial Render ---
renderTasks();