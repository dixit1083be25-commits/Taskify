// Todo App Logic

document.addEventListener('DOMContentLoaded', () => {
    const todoInput = document.getElementById('todoInput');
    const addBtn = document.getElementById('addBtn');
    const todoList = document.getElementById('todoList');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // New UI Elements
    const searchInput = document.getElementById('searchInput');
    const searchSection = document.getElementById('searchSection');
    const taskInputSection = document.getElementById('taskInputSection');
    
    // Reminder elements
    const reminderDateInput = document.getElementById('reminderDate');
    const reminderTimeInput = document.getElementById('reminderTime');
    const reminderSound = document.getElementById('reminderSound');
    
    // Task data
    let tasks = [];
    let currentFilter = 'all';
    let searchQuery = '';

    // Request notification permissions
    let notificationPermissionGranted = false;
    if ("Notification" in window) {
        if (Notification.permission === "granted") {
            notificationPermissionGranted = true;
        } else if (Notification.permission !== "denied") {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                    notificationPermissionGranted = true;
                }
            });
        }
    }

    // Initialize
    loadTasks();
    renderTasks();
    startReminderCheck();

    function getStorageKey() {
        return 'tasks_global';
    }

    function loadTasks() {
        const savedTasks = localStorage.getItem(getStorageKey());
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
        }
    }

    function saveTasks() {
        localStorage.setItem(getStorageKey(), JSON.stringify(tasks));
    }

    function addTask(text) {
        if (!text.trim()) return;

        // Ask for permission if they use reminder
        if ((reminderDateInput && reminderDateInput.value || reminderTimeInput && reminderTimeInput.value) && !notificationPermissionGranted && "Notification" in window) {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") notificationPermissionGranted = true;
            });
        }

        const newTask = {
            id: Date.now().toString(),
            text: text.trim(),
            completed: false,
            reminderDate: reminderDateInput ? reminderDateInput.value : null,
            reminderTime: reminderTimeInput ? reminderTimeInput.value : null,
            reminderNotified: false,
            reminderTriggered: false
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();
        
        // Reset inputs
        todoInput.value = '';
        if (reminderDateInput) reminderDateInput.value = '';
        if (reminderTimeInput) reminderTimeInput.value = '';
    }

    function toggleTask(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                const isNowCompleted = !task.completed;
                // If marking as completed, remove the reminder
                if (isNowCompleted) {
                    return { 
                        ...task, 
                        completed: true, 
                        reminderDate: null, 
                        reminderTime: null, 
                        reminderNotified: false, 
                        reminderTriggered: false 
                    };
                } else {
                    return { ...task, completed: false };
                }
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }

    function clearReminder(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, reminderDate: null, reminderTime: null, reminderNotified: false, reminderTriggered: false };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function renderTasks() {
        if (!todoList) return;
        
        todoList.innerHTML = '';

        // Visibility Toggling and Placeholder Update based on Active Tab
        if (currentFilter === 'all') {
            if (searchSection) searchSection.style.display = 'block';
            if (searchInput) searchInput.placeholder = 'Search all tasks...';
            if (taskInputSection) taskInputSection.style.display = 'flex';
        } else if (currentFilter === 'pending') {
            if (searchSection) searchSection.style.display = 'none';
            if (taskInputSection) taskInputSection.style.display = 'flex';
        } else if (currentFilter === 'completed') {
            if (searchSection) searchSection.style.display = 'block';
            if (searchInput) searchInput.placeholder = 'Search completed tasks...';
            if (taskInputSection) taskInputSection.style.display = 'none';
        }

        let filteredTasks = tasks;
        
        // Apply Tab Filter
        if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        } else if (currentFilter === 'pending') {
            filteredTasks = tasks.filter(task => !task.completed);
        }

        // Apply Search Filter (Active on "all" and "completed" tabs)
        if (searchQuery.trim() !== '') {
            filteredTasks = filteredTasks.filter(task => task.text.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        // Empty State Messages
        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'text-center text-muted mt-4';
            
            if (searchQuery.trim() !== '') {
                if (currentFilter === 'completed') {
                    emptyMessage.textContent = 'No matching completed tasks found.';
                } else {
                    emptyMessage.textContent = `No tasks matching "${searchQuery}".`;
                }
            } else if (currentFilter === 'completed') {
                emptyMessage.textContent = 'No completed tasks yet.';
            } else if (currentFilter === 'pending') {
                emptyMessage.textContent = 'No pending tasks.';
            } else {
                emptyMessage.textContent = 'No tasks found. Start adding some!';
            }
            
            todoList.appendChild(emptyMessage);
            return;
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''} ${task.reminderTriggered ? 'reminder-triggered' : ''}`;
            
            let reminderHtml = '';
            // Only render reminder info if it's set and the task is NOT completed
            if ((task.reminderDate || task.reminderTime) && !task.completed) {
                const dateStr = task.reminderDate || 'Any day';
                const timeStr = task.reminderTime || 'Any time';
                reminderHtml = `<span class="reminder-info">⏰ ${dateStr} ${timeStr}</span>`;
            }

            li.innerHTML = `
                <div class="todo-content" onclick="toggleTaskHandler('${task.id}')">
                    <input type="checkbox" class="todo-checkbox" ${task.completed ? 'checked' : ''} onclick="event.stopPropagation(); toggleTaskHandler('${task.id}')">
                    <span class="todo-text">${escapeHTML(task.text)}</span>
                    ${reminderHtml}
                </div>
                <div class="todo-actions">
                    ${(task.reminderDate || task.reminderTime) && !task.completed ? `<button class="delete-btn" onclick="clearReminderHandler('${task.id}')" aria-label="Clear Reminder" style="color: var(--primary-color);" title="Remove Reminder">⏱️✖️</button>` : ''}
                    <button class="delete-btn" onclick="deleteTaskHandler('${task.id}')" aria-label="Delete task">
                        🗑️
                    </button>
                </div>
            `;
            
            todoList.appendChild(li);
        });
    }

    function startReminderCheck() {
        setInterval(() => {
            const now = new Date();
            let stateChanged = false;

            tasks.forEach(task => {
                if (task.completed || task.reminderNotified || (!task.reminderDate && !task.reminderTime)) return;

                // Create a date object for the reminder
                let reminderStr = '';
                if (task.reminderDate && task.reminderTime) {
                    reminderStr = `${task.reminderDate}T${task.reminderTime}`;
                } else if (task.reminderDate) {
                    reminderStr = `${task.reminderDate}T00:00`;
                } else if (task.reminderTime) {
                    const today = now.toISOString().split('T')[0];
                    reminderStr = `${today}T${task.reminderTime}`;
                }

                const reminderTime = new Date(reminderStr);

                if (now >= reminderTime) {
                    // Trigger reminder
                    task.reminderNotified = true;
                    task.reminderTriggered = true;
                    stateChanged = true;
                    triggerNotification(task);
                }
            });

            if (stateChanged) {
                saveTasks();
                renderTasks();
            }
        }, 10000); // Check every 10 seconds
    }

    function triggerNotification(task) {
        // Play sound
        if (reminderSound) {
            reminderSound.currentTime = 0;
            reminderSound.play().catch(e => console.log('Audio play failed:', e));
        }

        const title = "Task Reminder";
        const options = {
            body: `Reminder: ${task.text}`,
            icon: 'https://cdn-icons-png.flaticon.com/512/825/825590.png' // Generic alarm icon
        };

        if (notificationPermissionGranted) {
            try {
                new Notification(title, options);
            } catch (e) {
                // Some browsers (like mobile) might require ServiceWorkers for Notifications
                setTimeout(() => alert(`⏰ Reminder: ${task.text}`), 100);
            }
        } else {
            // Fallback
            setTimeout(() => alert(`⏰ Reminder: ${task.text}`), 100);
        }
    }

    // Global handlers for inline onclick
    window.toggleTaskHandler = toggleTask;
    window.deleteTaskHandler = deleteTask;
    window.clearReminderHandler = clearReminder;

    // Event Listeners
    if (addBtn) {
        addBtn.addEventListener('click', () => addTask(todoInput.value));
    }

    if (todoInput) {
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTask(todoInput.value);
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderTasks();
        });
    }

    if (filterBtns) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active class
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Update filter and render
                currentFilter = btn.getAttribute('data-filter');
                
                // Reset search when switching tabs
                searchQuery = '';
                if (searchInput) searchInput.value = '';
                
                renderTasks();
            });
        });
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
