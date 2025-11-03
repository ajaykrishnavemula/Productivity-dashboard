/* ============================================
   PRODUCTIVITY DASHBOARD - TODO MANAGER MODULE
   Task management with CRUD operations
   ============================================ */

const TodoManager = (() => {
    // Private state
    let tasks = [];
    let currentFilter = 'all';
    let currentSort = 'date-desc';
    let editingTaskId = null;

    // DOM elements
    let tasksContainer;
    let taskModal;
    let taskForm;
    let taskTitleInput;
    let taskDescriptionInput;
    let taskDueDateInput;
    let taskPriorityInput;
    let addTaskBtn;
    let closeModalBtn;
    let cancelTaskBtn;
    let saveTaskBtn;
    let filterBtns;
    let sortSelect;
    let modalTitle;

    /**
     * Initialize todo manager
     */
    function init() {
        cacheDOM();
        bindEvents();
        loadTasks();
        render();
    }

    /**
     * Cache DOM elements
     */
    function cacheDOM() {
        tasksContainer = document.getElementById('tasks-container');
        taskModal = document.getElementById('task-modal');
        taskForm = document.getElementById('task-form');
        taskTitleInput = document.getElementById('task-title');
        taskDescriptionInput = document.getElementById('task-description');
        taskDueDateInput = document.getElementById('task-due-date');
        taskPriorityInput = document.getElementById('task-priority');
        addTaskBtn = document.getElementById('add-task-btn');
        closeModalBtn = document.getElementById('close-task-modal');
        cancelTaskBtn = document.getElementById('cancel-task-btn');
        saveTaskBtn = document.getElementById('save-task-btn');
        filterBtns = document.querySelectorAll('.filter-btn');
        sortSelect = document.getElementById('task-sort');
        modalTitle = document.getElementById('task-modal-title');
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Add task button
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', openAddModal);
        }

        // Modal close buttons
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', closeModal);
        }
        if (cancelTaskBtn) {
            cancelTaskBtn.addEventListener('click', closeModal);
        }

        // Form submission
        if (taskForm) {
            taskForm.addEventListener('submit', handleFormSubmit);
        }

        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', handleFilterClick);
        });

        // Sort select
        if (sortSelect) {
            sortSelect.addEventListener('change', handleSortChange);
        }

        // Close modal on backdrop click
        if (taskModal) {
            taskModal.addEventListener('click', (e) => {
                if (e.target === taskModal) {
                    closeModal();
                }
            });
        }

        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && taskModal?.classList.contains('active')) {
                closeModal();
            }
        });
    }

    /**
     * Load tasks from storage
     */
    function loadTasks() {
        tasks = StorageService.getTasks();
        EventBus.emit(EVENTS.TASKS_LOADED, { count: tasks.length });
    }

    /**
     * Save tasks to storage
     */
    function saveTasks() {
        StorageService.saveTasks(tasks);
        EventBus.emit(EVENTS.DATA_SAVED, { type: 'tasks' });
    }

    /**
     * Open add task modal
     */
    function openAddModal() {
        editingTaskId = null;
        taskForm.reset();
        if (modalTitle) {
            modalTitle.textContent = 'Add New Task';
        }
        if (saveTaskBtn) {
            saveTaskBtn.textContent = 'Save Task';
        }
        openModal();
    }

    /**
     * Open edit task modal
     * @param {string} taskId - Task ID to edit
     */
    function openEditModal(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        editingTaskId = taskId;
        taskTitleInput.value = task.title;
        taskDescriptionInput.value = task.description || '';
        taskDueDateInput.value = task.dueDate || '';
        taskPriorityInput.value = task.priority;

        if (modalTitle) {
            modalTitle.textContent = 'Edit Task';
        }
        if (saveTaskBtn) {
            saveTaskBtn.textContent = 'Update Task';
        }
        openModal();
    }

    /**
     * Open modal
     */
    function openModal() {
        if (taskModal) {
            taskModal.classList.add('active');
            taskTitleInput?.focus();
            EventBus.emit(EVENTS.MODAL_OPENED, { type: 'task' });
        }
    }

    /**
     * Close modal
     */
    function closeModal() {
        if (taskModal) {
            taskModal.classList.remove('active');
            taskForm.reset();
            editingTaskId = null;
            EventBus.emit(EVENTS.MODAL_CLOSED, { type: 'task' });
        }
    }

    /**
     * Handle form submission
     * @param {Event} e - Submit event
     */
    function handleFormSubmit(e) {
        e.preventDefault();

        const taskData = {
            title: taskTitleInput.value.trim(),
            description: taskDescriptionInput.value.trim(),
            dueDate: taskDueDateInput.value,
            priority: taskPriorityInput.value
        };

        // Validate task data
        const validation = Validation.validateTask(taskData);
        if (!validation.isValid) {
            alert(validation.errors.join('\n'));
            return;
        }

        if (editingTaskId) {
            updateTask(editingTaskId, taskData);
        } else {
            addTask(taskData);
        }

        closeModal();
    }

    /**
     * Add new task
     * @param {Object} taskData - Task data
     */
    function addTask(taskData) {
        const task = {
            id: Helpers.generateId(),
            ...taskData,
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        tasks.unshift(task);
        saveTasks();
        render();

        EventBus.emit(EVENTS.TASK_ADDED, task);
        Helpers.showNotification('Task added successfully!', 'success');
    }

    /**
     * Update existing task
     * @param {string} taskId - Task ID
     * @param {Object} taskData - Updated task data
     */
    function updateTask(taskId, taskData) {
        const index = tasks.findIndex(t => t.id === taskId);
        if (index === -1) return;

        tasks[index] = {
            ...tasks[index],
            ...taskData,
            updatedAt: new Date().toISOString()
        };

        saveTasks();
        render();

        EventBus.emit(EVENTS.TASK_UPDATED, tasks[index]);
        Helpers.showNotification('Task updated successfully!', 'success');
    }

    /**
     * Delete task
     * @param {string} taskId - Task ID
     */
    function deleteTask(taskId) {
        if (!confirm('Are you sure you want to delete this task?')) {
            return;
        }

        const index = tasks.findIndex(t => t.id === taskId);
        if (index === -1) return;

        const deletedTask = tasks.splice(index, 1)[0];
        saveTasks();
        render();

        EventBus.emit(EVENTS.TASK_DELETED, deletedTask);
        Helpers.showNotification('Task deleted successfully!', 'success');
    }

    /**
     * Toggle task completion
     * @param {string} taskId - Task ID
     */
    function toggleComplete(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        task.completed = !task.completed;
        task.updatedAt = new Date().toISOString();

        saveTasks();
        render();

        EventBus.emit(EVENTS.TASK_COMPLETED, task);
    }

    /**
     * Handle filter button click
     * @param {Event} e - Click event
     */
    function handleFilterClick(e) {
        const filter = e.target.dataset.filter;
        if (!filter) return;

        currentFilter = filter;

        // Update active filter button
        filterBtns.forEach(btn => {
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        render();
    }

    /**
     * Handle sort change
     * @param {Event} e - Change event
     */
    function handleSortChange(e) {
        currentSort = e.target.value;
        render();
    }

    /**
     * Get filtered tasks
     * @returns {Array} Filtered tasks
     */
    function getFilteredTasks() {
        let filtered = [...tasks];

        // Apply filter
        switch (currentFilter) {
            case 'active':
                filtered = filtered.filter(t => !t.completed);
                break;
            case 'completed':
                filtered = filtered.filter(t => t.completed);
                break;
            default:
                // 'all' - no filtering
                break;
        }

        // Apply sort
        switch (currentSort) {
            case 'date-asc':
                filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'date-desc':
                filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'priority-desc':
                filtered.sort((a, b) => {
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                });
                break;
            case 'priority-asc':
                filtered.sort((a, b) => {
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return priorityOrder[a.priority] - priorityOrder[b.priority];
                });
                break;
        }

        return filtered;
    }

    /**
     * Render tasks
     */
    function render() {
        if (!tasksContainer) return;

        const filtered = getFilteredTasks();

        if (filtered.length === 0) {
            tasksContainer.innerHTML = '<p class="empty-state">No tasks found</p>';
            updateBadge();
            return;
        }

        tasksContainer.innerHTML = filtered.map(task => createTaskHTML(task)).join('');

        // Bind task action events
        bindTaskActions();
        updateBadge();
    }

    /**
     * Create task HTML
     * @param {Object} task - Task object
     * @returns {string} Task HTML
     */
    function createTaskHTML(task) {
        const dueDate = task.dueDate ? new Date(task.dueDate) : null;
        let dueDateClass = '';
        let dueDateText = '';

        if (dueDate) {
            if (DateUtils.isToday(dueDate)) {
                dueDateClass = 'today';
                dueDateText = 'Due Today';
            } else if (DateUtils.isPast(dueDate) && !task.completed) {
                dueDateClass = 'overdue';
                dueDateText = 'Overdue';
            } else if (DateUtils.isTomorrow(dueDate)) {
                dueDateClass = 'upcoming';
                dueDateText = 'Due Tomorrow';
            } else {
                dueDateClass = 'upcoming';
                dueDateText = DateUtils.formatDate(dueDate, 'short');
            }
        }

        return `
            <div class="task-card priority-${task.priority} ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <input 
                        type="checkbox" 
                        class="task-checkbox" 
                        ${task.completed ? 'checked' : ''}
                        data-action="toggle"
                    >
                    <div class="task-content">
                        <h3 class="task-title">${Helpers.escapeHtml(task.title)}</h3>
                        ${task.description ? `<p class="task-description">${Helpers.escapeHtml(task.description)}</p>` : ''}
                        <div class="task-meta">
                            <span class="task-priority ${task.priority}">${Helpers.capitalize(task.priority)}</span>
                            ${dueDate ? `<span class="task-due-date ${dueDateClass}">📅 ${dueDateText}</span>` : ''}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="task-action-btn edit" data-action="edit" title="Edit task">✏️</button>
                        <button class="task-action-btn delete" data-action="delete" title="Delete task">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Bind task action events
     */
    function bindTaskActions() {
        tasksContainer.querySelectorAll('.task-card').forEach(card => {
            const taskId = card.dataset.taskId;

            // Toggle completion
            const checkbox = card.querySelector('[data-action="toggle"]');
            if (checkbox) {
                checkbox.addEventListener('change', () => toggleComplete(taskId));
            }

            // Edit task
            const editBtn = card.querySelector('[data-action="edit"]');
            if (editBtn) {
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openEditModal(taskId);
                });
            }

            // Delete task
            const deleteBtn = card.querySelector('[data-action="delete"]');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteTask(taskId);
                });
            }
        });
    }

    /**
     * Update navigation badge
     */
    function updateBadge() {
        const activeCount = tasks.filter(t => !t.completed).length;
        Navigation.updateBadge('todo', activeCount);
    }

    /**
     * Get task statistics
     * @returns {Object} Task statistics
     */
    function getStats() {
        return {
            total: tasks.length,
            active: tasks.filter(t => !t.completed).length,
            completed: tasks.filter(t => t.completed).length,
            overdue: tasks.filter(t => {
                if (t.completed || !t.dueDate) return false;
                return DateUtils.isPast(new Date(t.dueDate));
            }).length
        };
    }

    // Public API
    return {
        init,
        render,
        getStats,
        getTasks: () => tasks
    };
})();


