// ================================
// GET REFERENCES TO HTML ELEMENTS
// ================================
// We grab each element we need to work with and store them in variables
// Think of variables like labeled boxes that hold information

const taskInput = document.getElementById('taskInput');   // The text input box
const addBtn = document.getElementById('addBtn');         // The "Add Task" button
const taskList = document.getElementById('taskList');     // The list container
const taskCount = document.getElementById('taskCount');   // The counter text
const clearBtn = document.getElementById('clearBtn');     // The "Clear Completed" button
const emptyState = document.getElementById('emptyState'); // The empty message

// ================================
// LOAD SAVED TASKS ON PAGE LOAD
// ================================
// When the page opens, load any tasks the user saved before

let tasks = loadTasks(); // Load tasks from browser storage
renderAllTasks();        // Display them on screen

// ================================
// EVENT LISTENERS
// ================================
// "Listen" for user actions and respond to them
// Think of these like setting up a doorbell — when pressed, something happens

// When "Add Task" button is clicked → add a task
addBtn.addEventListener('click', handleAddTask);

// When user presses Enter key in the input → add a task
taskInput.addEventListener('keypress', function (event) {
  if (event.key === 'Enter') {
    handleAddTask();
  }
});

// When "Clear Completed" button is clicked → remove done tasks
clearBtn.addEventListener('click', clearCompletedTasks);

// ================================
// CORE FUNCTIONS
// ================================

// FUNCTION: Handle adding a new task
function handleAddTask() {
  // Get what the user typed, and remove extra spaces
  const taskText = taskInput.value.trim();

  // If the input is empty, shake it and stop
  if (taskText === '') {
    shakeInput();
    return; // Stop here — don't add an empty task
  }

  // Create a new task object (like a mini record with properties)
  const newTask = {
    id: Date.now(),        // Unique ID using current timestamp
    text: taskText,        // The task description
    completed: false       // Not done yet
  };

  // Add the new task to our tasks array (list of all tasks)
  tasks.push(newTask);

  // Save to browser storage so it persists after refresh
  saveTasks();

  // Rebuild the task list on screen
  renderAllTasks();

  // Clear the input box and put cursor back in it
  taskInput.value = '';
  taskInput.focus();
}

// FUNCTION: Toggle a task between complete and incomplete
function toggleTask(taskId) {
  // Find the task with this ID and flip its completed status
  tasks = tasks.map(function (task) {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });

  saveTasks();
  renderAllTasks();
}

// FUNCTION: Delete a single task
function deleteTask(taskId) {
  // Keep all tasks EXCEPT the one being deleted
  tasks = tasks.filter(function (task) {
    return task.id !== taskId;
  });

  saveTasks();
  renderAllTasks();
}

// FUNCTION: Clear all completed tasks
function clearCompletedTasks() {
  // Keep only tasks that are NOT completed
  tasks = tasks.filter(function (task) {
    return !task.completed;
  });

  saveTasks();
  renderAllTasks();
}

// ================================
// RENDER FUNCTION
// (Draws all tasks on the screen)
// ================================

function renderAllTasks() {
  // Clear the current list before redrawing
  taskList.innerHTML = '';

  // Count incomplete tasks
  const remaining = tasks.filter(function (task) {
    return !task.completed;
  }).length;

  // Update the task counter text
  taskCount.textContent = remaining === 1
    ? '1 task remaining'
    : remaining + ' tasks remaining';

  // Show empty state message if no tasks exist
  if (tasks.length === 0) {
    emptyState.style.display = 'block';
    return; // Stop here — nothing to draw
  } else {
    emptyState.style.display = 'none';
  }

  // Loop through every task and create an HTML element for it
  tasks.forEach(function (task) {
    // Create a list item element
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');

    // Build the inner HTML for this task
    li.innerHTML = `
      <div class="task-checkbox" onclick="toggleTask(${task.id})"></div>
      <span class="task-text">${escapeHTML(task.text)}</span>
      <button class="delete-btn" onclick="deleteTask(${task.id})">×</button>
    `;

    // Add this task element to the list
    taskList.appendChild(li);
  });
}

// ================================
// STORAGE FUNCTIONS
// (Save/load tasks in the browser)
// ================================

// FUNCTION: Save tasks to browser's localStorage
function saveTasks() {
  // localStorage is like a small notepad built into the browser
  // JSON.stringify converts our tasks array into text for storage
  localStorage.setItem('myTodoTasks', JSON.stringify(tasks));
}

// FUNCTION: Load tasks from browser's localStorage
function loadTasks() {
  const saved = localStorage.getItem('myTodoTasks');

  // If there's saved data, parse it back into an array
  // If not, return an empty array (fresh start)
  return saved ? JSON.parse(saved) : [];
}

// ================================
// HELPER FUNCTIONS
// ================================

// FUNCTION: Shake the input box if user tries to add empty task
function shakeInput() {
  taskInput.style.borderColor = '#e74c3c';
  taskInput.style.animation = 'none';

  // Use setTimeout to trigger animation after a tiny delay
  setTimeout(function () {
    taskInput.style.animation = 'shake 0.4s ease';
  }, 10);

  // Reset border color after 1 second
  setTimeout(function () {
    taskInput.style.borderColor = '';
    taskInput.style.animation = '';
  }, 1000);
}

// FUNCTION: Escape HTML to prevent security issues
// (Stops malicious code from being injected as task text)
function escapeHTML(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}