/* ============================================
   PRODUCTIVITY DASHBOARD - CALORIE TRACKER MODULE
   Meal tracking and calorie management
   ============================================ */

const CalorieTracker = (() => {
    // Private state
    let meals = [];
    let dailyBudget = 2000;
    let currentDate = new Date().toISOString().split('T')[0];

    // DOM elements
    let mealsContainer;
    let mealModal;
    let mealForm;
    let mealNameInput;
    let mealCaloriesInput;
    let addMealBtn;
    let closeMealModalBtn;
    let cancelMealBtn;
    let saveMealBtn;
    let budgetInput;
    let setBudgetBtn;
    let totalCaloriesEl;
    let remainingCaloriesEl;
    let progressBar;
    let progressPercentEl;
    let dateInput;

    /**
     * Initialize calorie tracker
     */
    function init() {
        cacheDOM();
        bindEvents();
        loadData();
        render();
    }

    /**
     * Cache DOM elements
     */
    function cacheDOM() {
        mealsContainer = document.getElementById('meals-container');
        mealModal = document.getElementById('meal-modal');
        mealForm = document.getElementById('meal-form');
        mealNameInput = document.getElementById('meal-name');
        mealCaloriesInput = document.getElementById('meal-calories');
        addMealBtn = document.getElementById('add-meal-btn');
        closeMealModalBtn = document.getElementById('close-meal-modal');
        cancelMealBtn = document.getElementById('cancel-meal-btn');
        saveMealBtn = document.getElementById('save-meal-btn');
        budgetInput = document.getElementById('calorie-budget');
        setBudgetBtn = document.getElementById('set-budget-btn');
        totalCaloriesEl = document.getElementById('total-calories');
        remainingCaloriesEl = document.getElementById('remaining-calories');
        progressBar = document.getElementById('calorie-progress-bar');
        progressPercentEl = document.getElementById('calorie-progress-percent');
        dateInput = document.getElementById('calorie-date');
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Add meal button
        if (addMealBtn) {
            addMealBtn.addEventListener('click', openModal);
        }

        // Modal close buttons
        if (closeMealModalBtn) {
            closeMealModalBtn.addEventListener('click', closeModal);
        }
        if (cancelMealBtn) {
            cancelMealBtn.addEventListener('click', closeModal);
        }

        // Form submission
        if (mealForm) {
            mealForm.addEventListener('submit', handleFormSubmit);
        }

        // Budget setting
        if (setBudgetBtn) {
            setBudgetBtn.addEventListener('click', handleSetBudget);
        }

        // Date change
        if (dateInput) {
            dateInput.addEventListener('change', handleDateChange);
        }

        // Close modal on backdrop click
        if (mealModal) {
            mealModal.addEventListener('click', (e) => {
                if (e.target === mealModal) {
                    closeModal();
                }
            });
        }

        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mealModal?.classList.contains('active')) {
                closeModal();
            }
        });
    }

    /**
     * Load data from storage
     */
    function loadData() {
        meals = StorageService.getMeals();
        dailyBudget = StorageService.get(CONFIG.STORAGE_KEYS.CALORIE_BUDGET, 2000);
        
        // Set budget input value
        if (budgetInput) {
            budgetInput.value = dailyBudget;
        }

        // Set date input to today
        if (dateInput) {
            dateInput.value = currentDate;
        }

        EventBus.emit(EVENTS.MEALS_LOADED, { count: meals.length });
    }

    /**
     * Save meals to storage
     */
    function saveMeals() {
        StorageService.saveMeals(meals);
        EventBus.emit(EVENTS.DATA_SAVED, { type: 'meals' });
    }

    /**
     * Open add meal modal
     */
    function openModal() {
        mealForm.reset();
        if (mealModal) {
            mealModal.classList.add('active');
            mealNameInput?.focus();
            EventBus.emit(EVENTS.MODAL_OPENED, { type: 'meal' });
        }
    }

    /**
     * Close modal
     */
    function closeModal() {
        if (mealModal) {
            mealModal.classList.remove('active');
            mealForm.reset();
            EventBus.emit(EVENTS.MODAL_CLOSED, { type: 'meal' });
        }
    }

    /**
     * Handle form submission
     * @param {Event} e - Submit event
     */
    function handleFormSubmit(e) {
        e.preventDefault();

        const mealData = {
            name: mealNameInput.value.trim(),
            calories: parseInt(mealCaloriesInput.value, 10)
        };

        // Validate meal data
        const validation = Validation.validateMeal(mealData);
        if (!validation.isValid) {
            alert(validation.errors.join('\n'));
            return;
        }

        addMeal(mealData);
        closeModal();
    }

    /**
     * Add new meal
     * @param {Object} mealData - Meal data
     */
    function addMeal(mealData) {
        const meal = {
            id: Helpers.generateId(),
            ...mealData,
            date: currentDate,
            createdAt: new Date().toISOString()
        };

        meals.unshift(meal);
        saveMeals();
        render();

        EventBus.emit(EVENTS.MEAL_ADDED, meal);
        Helpers.showNotification('Meal added successfully!', 'success');
    }

    /**
     * Delete meal
     * @param {string} mealId - Meal ID
     */
    function deleteMeal(mealId) {
        if (!confirm('Are you sure you want to delete this meal?')) {
            return;
        }

        const index = meals.findIndex(m => m.id === mealId);
        if (index === -1) return;

        const deletedMeal = meals.splice(index, 1)[0];
        saveMeals();
        render();

        EventBus.emit(EVENTS.MEAL_DELETED, deletedMeal);
        Helpers.showNotification('Meal deleted successfully!', 'success');
    }

    /**
     * Handle budget setting
     */
    function handleSetBudget() {
        const budget = parseInt(budgetInput.value, 10);

        if (isNaN(budget) || budget < 500 || budget > 10000) {
            alert('Please enter a valid budget between 500 and 10,000 calories');
            return;
        }

        dailyBudget = budget;
        StorageService.set(CONFIG.STORAGE_KEYS.CALORIE_BUDGET, dailyBudget);
        render();

        EventBus.emit(EVENTS.BUDGET_UPDATED, { budget: dailyBudget });
        Helpers.showNotification('Daily budget updated!', 'success');
    }

    /**
     * Handle date change
     * @param {Event} e - Change event
     */
    function handleDateChange(e) {
        currentDate = e.target.value;
        render();
    }

    /**
     * Get meals for current date
     * @returns {Array} Filtered meals
     */
    function getMealsForDate() {
        return meals.filter(m => m.date === currentDate);
    }

    /**
     * Calculate total calories for current date
     * @returns {number} Total calories
     */
    function calculateTotalCalories() {
        return getMealsForDate().reduce((sum, meal) => sum + meal.calories, 0);
    }

    /**
     * Calculate remaining calories
     * @returns {number} Remaining calories
     */
    function calculateRemainingCalories() {
        return dailyBudget - calculateTotalCalories();
    }

    /**
     * Calculate progress percentage
     * @returns {number} Progress percentage
     */
    function calculateProgress() {
        const total = calculateTotalCalories();
        return Math.min((total / dailyBudget) * 100, 100);
    }

    /**
     * Update statistics display
     */
    function updateStats() {
        const total = calculateTotalCalories();
        const remaining = calculateRemainingCalories();
        const progress = calculateProgress();

        // Update total calories
        if (totalCaloriesEl) {
            totalCaloriesEl.textContent = total;
        }

        // Update remaining calories
        if (remainingCaloriesEl) {
            remainingCaloriesEl.textContent = remaining;
            
            // Add warning class if over budget
            if (remaining < 0) {
                remainingCaloriesEl.classList.add('over-budget');
            } else {
                remainingCaloriesEl.classList.remove('over-budget');
            }
        }

        // Update progress bar
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
            
            // Change color based on progress
            if (progress >= 100) {
                progressBar.classList.add('over-budget');
            } else if (progress >= 80) {
                progressBar.classList.add('warning');
            } else {
                progressBar.classList.remove('over-budget', 'warning');
            }
        }

        // Update progress percentage
        if (progressPercentEl) {
            progressPercentEl.textContent = `${Math.round(progress)}%`;
        }
    }

    /**
     * Render meals
     */
    function render() {
        if (!mealsContainer) return;

        const todayMeals = getMealsForDate();

        if (todayMeals.length === 0) {
            mealsContainer.innerHTML = '<p class="empty-state">No meals logged for this date</p>';
            updateStats();
            return;
        }

        mealsContainer.innerHTML = todayMeals.map(meal => createMealHTML(meal)).join('');

        // Bind meal action events
        bindMealActions();
        updateStats();
    }

    /**
     * Create meal HTML
     * @param {Object} meal - Meal object
     * @returns {string} Meal HTML
     */
    function createMealHTML(meal) {
        const time = DateUtils.formatTime(new Date(meal.createdAt));
        
        return `
            <div class="meal-card" data-meal-id="${meal.id}">
                <div class="meal-info">
                    <h4 class="meal-name">${Helpers.escapeHtml(meal.name)}</h4>
                    <span class="meal-time">${time}</span>
                </div>
                <div class="meal-calories">
                    <span class="calories-value">${meal.calories}</span>
                    <span class="calories-label">cal</span>
                </div>
                <button class="meal-delete-btn" data-action="delete" title="Delete meal">🗑️</button>
            </div>
        `;
    }

    /**
     * Bind meal action events
     */
    function bindMealActions() {
        mealsContainer.querySelectorAll('.meal-card').forEach(card => {
            const mealId = card.dataset.mealId;

            // Delete meal
            const deleteBtn = card.querySelector('[data-action="delete"]');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteMeal(mealId);
                });
            }
        });
    }

    /**
     * Get calorie statistics
     * @returns {Object} Calorie statistics
     */
    function getStats() {
        return {
            total: calculateTotalCalories(),
            budget: dailyBudget,
            remaining: calculateRemainingCalories(),
            progress: calculateProgress(),
            mealsCount: getMealsForDate().length
        };
    }

    /**
     * Get weekly summary
     * @returns {Array} Weekly calorie data
     */
    function getWeeklySummary() {
        const today = new Date();
        const weekData = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dayMeals = meals.filter(m => m.date === dateStr);
            const total = dayMeals.reduce((sum, meal) => sum + meal.calories, 0);

            weekData.push({
                date: dateStr,
                day: DateUtils.getDayName(date),
                total,
                mealsCount: dayMeals.length
            });
        }

        return weekData;
    }

    // Public API
    return {
        init,
        render,
        getStats,
        getWeeklySummary,
        getMeals: () => meals
    };
})();


