/* ============================================
   PRODUCTIVITY DASHBOARD - EVENT BUS
   Event-driven communication between modules
   ============================================ */

const EventBus = (() => {
    // Private event listeners storage
    const events = {};

    return {
        /**
         * Subscribe to an event
         * @param {string} event - Event name
         * @param {Function} callback - Callback function
         * @returns {Function} Unsubscribe function
         */
        on(event, callback) {
            if (!events[event]) {
                events[event] = [];
            }
            
            events[event].push(callback);
            
            // Return unsubscribe function
            return () => this.off(event, callback);
        },

        /**
         * Unsubscribe from an event
         * @param {string} event - Event name
         * @param {Function} callback - Callback function to remove
         */
        off(event, callback) {
            if (!events[event]) return;
            
            events[event] = events[event].filter(cb => cb !== callback);
            
            // Clean up empty event arrays
            if (events[event].length === 0) {
                delete events[event];
            }
        },

        /**
         * Emit an event
         * @param {string} event - Event name
         * @param {*} data - Data to pass to callbacks
         */
        emit(event, data) {
            if (!events[event]) return;
            
            events[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event handler for "${event}":`, error);
                }
            });
        },

        /**
         * Subscribe to an event once
         * @param {string} event - Event name
         * @param {Function} callback - Callback function
         * @returns {Function} Unsubscribe function
         */
        once(event, callback) {
            const onceCallback = (data) => {
                callback(data);
                this.off(event, onceCallback);
            };
            
            return this.on(event, onceCallback);
        },

        /**
         * Get all registered events
         * @returns {Array<string>} Array of event names
         */
        getEvents() {
            return Object.keys(events);
        },

        /**
         * Get listener count for an event
         * @param {string} event - Event name
         * @returns {number} Number of listeners
         */
        listenerCount(event) {
            return events[event] ? events[event].length : 0;
        },

        /**
         * Remove all listeners for an event
         * @param {string} event - Event name (optional, removes all if not provided)
         */
        removeAllListeners(event) {
            if (event) {
                delete events[event];
            } else {
                Object.keys(events).forEach(key => delete events[key]);
            }
        },

        /**
         * Check if event has listeners
         * @param {string} event - Event name
         * @returns {boolean} True if event has listeners
         */
        hasListeners(event) {
            return events[event] && events[event].length > 0;
        }
    };
})();

// Event names constants for type safety
const EVENTS = {
    // Task events
    TASK_ADDED: 'task:added',
    TASK_UPDATED: 'task:updated',
    TASK_DELETED: 'task:deleted',
    TASK_COMPLETED: 'task:completed',
    TASKS_LOADED: 'tasks:loaded',
    
    // Calorie events
    MEAL_ADDED: 'meal:added',
    MEAL_DELETED: 'meal:deleted',
    BUDGET_UPDATED: 'budget:updated',
    CALORIES_CALCULATED: 'calories:calculated',
    
    // Game events
    GAME_STARTED: 'game:started',
    GAME_ROUND_PLAYED: 'game:round:played',
    GAME_ENDED: 'game:ended',
    GAME_RESET: 'game:reset',
    
    // Book events
    BOOK_ADDED: 'book:added',
    BOOK_UPDATED: 'book:updated',
    BOOK_DELETED: 'book:deleted',
    BOOKS_LOADED: 'books:loaded',
    
    // Navigation events
    VIEW_CHANGED: 'view:changed',
    
    // Theme events
    THEME_CHANGED: 'theme:changed',
    
    // State events
    STATE_CHANGED: 'state:changed',
    DATA_LOADED: 'data:loaded',
    DATA_SAVED: 'data:saved',
    
    // Error events
    ERROR_OCCURRED: 'error:occurred',
    
    // UI events
    MODAL_OPENED: 'modal:opened',
    MODAL_CLOSED: 'modal:closed',
    NOTIFICATION_SHOWN: 'notification:shown'
};

// Freeze the EVENTS object
Object.freeze(EVENTS);


