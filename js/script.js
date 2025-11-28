(function() {
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';
    let currentTheme = localStorage.getItem('theme') || 'standard-theme';

    const todoForm = document.getElementById('todoForm');
    const taskInput = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    const taskError = document.getElementById('taskError');
    const dateError = document.getElementById('dateError');
    const todoList = document.getElementById('todoList');
    const taskCount = document.getElementById('taskCount');
    const filterButtons = document.querySelectorAll('.btn-filter');
    const themeSelectors = document.querySelectorAll('.theme-selector');

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    // Initialize theme
    applyTheme(currentTheme);

    // Initialize
    renderTodos();

    // Theme selector event listeners
    themeSelectors.forEach(selector => {
        selector.addEventListener('click', function() {
            const theme = this.classList[0]; // Get first class (theme name)
            applyTheme(theme);
            localStorage.setItem('theme', theme);
        });
    });

    function applyTheme(theme) {
        // Remove all theme classes
        document.body.classList.remove('standard-theme', 'light-theme', 'darker-theme');
        
        // Add selected theme
        if (theme !== 'standard-theme') {
            document.body.classList.add(theme);
        }
        
        // Update active state on theme selectors
        themeSelectors.forEach(selector => {
            selector.classList.remove('active');
            if (selector.classList.contains(theme)) {
                selector.classList.add('active');
            }
        });
        
        currentTheme = theme;
    }

    // Form submission
    todoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            addTodo();
        }
    });

    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.getAttribute('data-filter');
            renderTodos();
        });
    });

    function validateForm() {
        let isValid = true;
        
        // Clear previous errors
        taskError.textContent = '';
        dateError.textContent = '';
        taskInput.classList.remove('error');
        dateInput.classList.remove('error');

        // Validate task
        const taskValue = taskInput.value.trim();
        if (taskValue === '') {
            taskError.textContent = 'Task description is required';
            taskInput.classList.add('error');
            isValid = false;
        } else if (taskValue.length < 3) {
            taskError.textContent = 'Task must be at least 3 characters';
            taskInput.classList.add('error');
            isValid = false;
        }

        // Validate date
        const dateValue = dateInput.value;
        if (dateValue === '') {
            dateError.textContent = 'Due date is required';
            dateInput.classList.add('error');
            isValid = false;
        } else {
            const selectedDate = new Date(dateValue);
            const todayDate = new Date(today);
            if (selectedDate < todayDate) {
                dateError.textContent = 'Due date cannot be in the past';
                dateInput.classList.add('error');
                isValid = false;
            }
        }

        return isValid;
    }

    function addTodo() {
        const todo = {
            id: Date.now(),
            task: taskInput.value.trim(),
            date: dateInput.value,
            completed: false
        };

        todos.push(todo);
        saveTodos();
        renderTodos();
        
        // Reset form
        todoForm.reset();
    }

    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }

    function toggleComplete(id) {
        const todo = todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            renderTodos();
        }
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    }

    function getFilteredTodos() {
        switch(currentFilter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            default:
                return todos;
        }
    }

    function renderTodos() {
        const filteredTodos = getFilteredTodos();
        
        // Update task count
        taskCount.textContent = `${filteredTodos.length} ${filteredTodos.length === 1 ? 'task' : 'tasks'}`;

        if (filteredTodos.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 11l3 3L22 4"></path>
                        <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
                    </svg>
                    <p>${currentFilter === 'all' ? 'No tasks yet. Add your first task to get started!' : `No ${currentFilter} tasks.`}</p>
                </div>
            `;
            return;
        }

        todoList.innerHTML = filteredTodos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="checkbox-wrapper">
                    <input 
                        type="checkbox" 
                        ${todo.completed ? 'checked' : ''} 
                        onchange="toggleComplete(${todo.id})"
                    >
                </div>
                <div class="todo-content">
                    <h3>${escapeHtml(todo.task)}</h3>
                    <p>
                        <span class="date-icon">📅</span>
                        ${formatDate(todo.date)}
                    </p>
                </div>
                <button class="btn-delete" onclick="deleteTodo(${todo.id})">
                    Delete
                </button>
            </div>
        `).join('');
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Make functions global
    window.deleteTodo = deleteTodo;
    window.toggleComplete = toggleComplete;
})();