/* ============================================
   PRODUCTIVITY DASHBOARD - MAIN APPLICATION
   Application initialization and coordination
   ============================================ */

const App = (() => {
    // Application state
    let isInitialized = false;
    let modules = {};

    /**
     * Initialize the application
     */
    function init() {
        if (isInitialized) {
            console.warn('Application already initialized');
            return;
        }

        console.log('🚀 Initializing Productivity Dashboard...');

        try {
            // Initialize core services first
            initializeServices();

            // Initialize all modules
            initializeModules();

            // Setup global event listeners
            setupGlobalListeners();

            // Setup periodic tasks
            setupPeriodicTasks();

            isInitialized = true;
            console.log('✅ Application initialized successfully');

            // Emit app ready event
            EventBus.emit(EVENTS.APP_READY);

            // Show welcome notification
            showWelcomeMessage();

        } catch (error) {
            console.error('❌ Application initialization failed:', error);
            handleInitializationError(error);
        }
    }

    /**
     * Initialize core services
     */
    function initializeServices() {
        console.log('📦 Initializing services...');

        // Storage service is already available globally
        // Event bus is already available globally
        
        // Verify localStorage is available
        if (!StorageService.isAvailable()) {
            throw new Error('localStorage is not available. Please enable cookies and try again.');
        }

        console.log('✓ Services initialized');
    }

    /**
     * Initialize all modules
     */
    function initializeModules() {
        console.log('🔧 Initializing modules...');

        // Initialize navigation first (controls view switching)
        if (typeof Navigation !== 'undefined') {
            Navigation.init();
            modules.navigation = Navigation;
            console.log('✓ Navigation module initialized');
        }

        // Initialize todo manager
        if (typeof TodoManager !== 'undefined') {
            TodoManager.init();
            modules.todoManager = TodoManager;
            console.log('✓ Todo Manager initialized');
        }

        // Initialize calorie tracker
        if (typeof CalorieTracker !== 'undefined') {
            CalorieTracker.init();
            modules.calorieTracker = CalorieTracker;
            console.log('✓ Calorie Tracker initialized');
        }

        // Initialize game engine
        if (typeof GameEngine !== 'undefined') {
            GameEngine.init();
            modules.gameEngine = GameEngine;
            console.log('✓ Game Engine initialized');
        }

        // Initialize library manager
        if (typeof LibraryManager !== 'undefined') {
            LibraryManager.init();
            modules.libraryManager = LibraryManager;
            console.log('✓ Library Manager initialized');
        }

        console.log('✓ All modules initialized');
    }

    /**
     * Setup global event listeners
     */
    function setupGlobalListeners() {
        console.log('🎧 Setting up global listeners...');

        // Listen for view changes to update overview
        EventBus.on(EVENTS.VIEW_CHANGED, handleViewChange);

        // Listen for data changes to update overview
        EventBus.on(EVENTS.TASK_ADDED, updateOverview);
        EventBus.on(EVENTS.TASK_UPDATED, updateOverview);
        EventBus.on(EVENTS.TASK_DELETED, updateOverview);
        EventBus.on(EVENTS.MEAL_ADDED, updateOverview);
        EventBus.on(EVENTS.MEAL_DELETED, updateOverview);
        EventBus.on(EVENTS.BOOK_ADDED, updateOverview);
        EventBus.on(EVENTS.BOOK_UPDATED, updateOverview);
        EventBus.on(EVENTS.BOOK_DELETED, updateOverview);

        // Listen for errors
        window.addEventListener('error', handleGlobalError);
        window.addEventListener('unhandledrejection', handleUnhandledRejection);

        // Listen for online/offline events
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Listen for visibility change (tab switching)
        document.addEventListener('visibilitychange', handleVisibilityChange);

        console.log('✓ Global listeners setup complete');
    }

    /**
     * Setup periodic tasks
     */
    function setupPeriodicTasks() {
        console.log('⏰ Setting up periodic tasks...');

        // Update overview every 5 minutes
        setInterval(() => {
            if (Navigation.getCurrentView() === 'overview') {
                updateOverview();
            }
        }, 5 * 60 * 1000);

        // Auto-save data every 2 minutes
        setInterval(() => {
            autoSave();
        }, 2 * 60 * 1000);

        console.log('✓ Periodic tasks setup complete');
    }

    /**
     * Handle view change
     * @param {Object} data - View change data
     */
    function handleViewChange(data) {
        console.log(`📍 View changed: ${data.from} → ${data.to}`);

        // Update overview when navigating to it
        if (data.to === 'overview') {
            updateOverview();
        }
    }

    /**
     * Update overview statistics
     */
    function updateOverview() {
        const overviewSection = document.getElementById('overview-section');
        if (!overviewSection || Navigation.getCurrentView() !== 'overview') {
            return;
        }

        // Get statistics from all modules
        const todoStats = modules.todoManager?.getStats() || {};
        const calorieStats = modules.calorieTracker?.getStats() || {};
        const gameStats = modules.gameEngine?.getStats() || {};
        const libraryStats = modules.libraryManager?.getStats() || {};

        // Update overview cards
        updateOverviewCard('overview-tasks', {
            title: 'Active Tasks',
            value: todoStats.active || 0,
            subtitle: `${todoStats.completed || 0} completed`,
            icon: '✅'
        });

        updateOverviewCard('overview-calories', {
            title: 'Today\'s Calories',
            value: calorieStats.total || 0,
            subtitle: `${calorieStats.remaining || 0} remaining`,
            icon: '🍎'
        });

        updateOverviewCard('overview-games', {
            title: 'Game Score',
            value: `${gameStats.playerScore || 0}-${gameStats.computerScore || 0}`,
            subtitle: `${gameStats.roundsPlayed || 0} rounds played`,
            icon: '🎮'
        });

        updateOverviewCard('overview-books', {
            title: 'Books Read',
            value: libraryStats.read || 0,
            subtitle: `${libraryStats.reading || 0} currently reading`,
            icon: '📚'
        });

        console.log('📊 Overview updated');
    }

    /**
     * Update overview card
     * @param {string} cardId - Card element ID
     * @param {Object} data - Card data
     */
    function updateOverviewCard(cardId, data) {
        const card = document.getElementById(cardId);
        if (!card) return;

        const iconEl = card.querySelector('.overview-icon');
        const titleEl = card.querySelector('.overview-title');
        const valueEl = card.querySelector('.overview-value');
        const subtitleEl = card.querySelector('.overview-subtitle');

        if (iconEl) iconEl.textContent = data.icon;
        if (titleEl) titleEl.textContent = data.title;
        if (valueEl) valueEl.textContent = data.value;
        if (subtitleEl) subtitleEl.textContent = data.subtitle;
    }

    /**
     * Auto-save data
     */
    function autoSave() {
        console.log('💾 Auto-saving data...');
        // Data is already saved by individual modules
        // This is just a periodic check/backup
        EventBus.emit(EVENTS.AUTO_SAVE);
    }

    /**
     * Show welcome message
     */
    function showWelcomeMessage() {
        const hour = new Date().getHours();
        let greeting = 'Hello';

        if (hour < 12) {
            greeting = 'Good morning';
        } else if (hour < 18) {
            greeting = 'Good afternoon';
        } else {
            greeting = 'Good evening';
        }

        Helpers.showNotification(`${greeting}! Welcome to your Productivity Dashboard 🚀`, 'info');
    }

    /**
     * Handle initialization error
     * @param {Error} error - Error object
     */
    function handleInitializationError(error) {
        const errorMessage = `
            <div style="padding: 20px; text-align: center;">
                <h2>⚠️ Initialization Error</h2>
                <p>The application failed to initialize properly.</p>
                <p><strong>Error:</strong> ${error.message}</p>
                <p>Please refresh the page and try again.</p>
            </div>
        `;

        document.body.innerHTML = errorMessage;
    }

    /**
     * Handle global errors
     * @param {ErrorEvent} event - Error event
     */
    function handleGlobalError(event) {
        console.error('Global error:', event.error);
        EventBus.emit(EVENTS.ERROR_OCCURRED, {
            type: 'global',
            error: event.error,
            message: event.message
        });
    }

    /**
     * Handle unhandled promise rejections
     * @param {PromiseRejectionEvent} event - Rejection event
     */
    function handleUnhandledRejection(event) {
        console.error('Unhandled promise rejection:', event.reason);
        EventBus.emit(EVENTS.ERROR_OCCURRED, {
            type: 'promise',
            error: event.reason
        });
    }

    /**
     * Handle online event
     */
    function handleOnline() {
        console.log('🌐 Connection restored');
        Helpers.showNotification('Connection restored', 'success');
        EventBus.emit(EVENTS.CONNECTION_RESTORED);
    }

    /**
     * Handle offline event
     */
    function handleOffline() {
        console.log('📡 Connection lost');
        Helpers.showNotification('No internet connection', 'warning');
        EventBus.emit(EVENTS.CONNECTION_LOST);
    }

    /**
     * Handle visibility change
     */
    function handleVisibilityChange() {
        if (document.hidden) {
            console.log('👋 Tab hidden');
            EventBus.emit(EVENTS.TAB_HIDDEN);
        } else {
            console.log('👁️ Tab visible');
            EventBus.emit(EVENTS.TAB_VISIBLE);
            // Refresh data when tab becomes visible
            if (Navigation.getCurrentView() === 'overview') {
                updateOverview();
            }
        }
    }

    /**
     * Get application info
     * @returns {Object} Application information
     */
    function getInfo() {
        return {
            name: CONFIG.APP_NAME,
            version: CONFIG.APP_VERSION,
            initialized: isInitialized,
            modules: Object.keys(modules),
            currentView: Navigation.getCurrentView()
        };
    }

    /**
     * Reset application data
     */
    function resetData() {
        if (!confirm('Are you sure you want to reset ALL data? This action cannot be undone!')) {
            return;
        }

        if (!confirm('This will delete all tasks, meals, game history, and books. Are you absolutely sure?')) {
            return;
        }

        console.log('🗑️ Resetting application data...');

        // Clear all storage
        StorageService.clear();

        // Reload the page
        window.location.reload();
    }

    /**
     * Export application data
     * @returns {Object} Exported data
     */
    function exportData() {
        console.log('📤 Exporting data...');

        const data = {
            exportDate: new Date().toISOString(),
            version: CONFIG.APP_VERSION,
            tasks: modules.todoManager?.getTasks() || [],
            meals: modules.calorieTracker?.getMeals() || [],
            books: modules.libraryManager?.getBooks() || [],
            gameHistory: modules.gameEngine?.getHistory() || [],
            settings: {
                calorieBudget: StorageService.get(CONFIG.STORAGE_KEYS.CALORIE_BUDGET, 2000)
            }
        };

        // Create download
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `productivity-dashboard-backup-${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);

        Helpers.showNotification('Data exported successfully!', 'success');
        console.log('✓ Data exported');

        return data;
    }

    // Public API
    return {
        init,
        getInfo,
        resetData,
        exportData,
        updateOverview
    };
})();

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        App.init();
    });
} else {
    // DOM already loaded
    App.init();
}

// Make App available globally for debugging
window.App = App;


