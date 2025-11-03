/* ============================================
   PRODUCTIVITY DASHBOARD - STORAGE SERVICE
   localStorage abstraction and data persistence
   ============================================ */

const StorageService = {
    /**
     * Save data to localStorage
     * @param {string} key - Storage key
     * @param {*} data - Data to store
     * @returns {boolean} Success status
     */
    set(key, data) {
        try {
            const serialized = JSON.stringify(data);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    },

    /**
     * Get data from localStorage
     * @param {string} key - Storage key
     * @param {*} defaultValue - Default value if key doesn't exist
     * @returns {*} Retrieved data or default value
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    },

    /**
     * Remove data from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} Success status
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    },

    /**
     * Clear all data from localStorage
     * @returns {boolean} Success status
     */
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    },

    /**
     * Check if key exists in localStorage
     * @param {string} key - Storage key
     * @returns {boolean} True if key exists
     */
    has(key) {
        return localStorage.getItem(key) !== null;
    },

    /**
     * Get all keys from localStorage
     * @returns {Array<string>} Array of keys
     */
    keys() {
        return Object.keys(localStorage);
    },

    /**
     * Get storage size in bytes
     * @returns {number} Size in bytes
     */
    getSize() {
        let size = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                size += localStorage[key].length + key.length;
            }
        }
        return size;
    },

    /**
     * Get storage size in human-readable format
     * @returns {string} Formatted size
     */
    getFormattedSize() {
        const bytes = this.getSize();
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    },

    /**
     * Export all data as JSON
     * @returns {string} JSON string of all data
     */
    exportData() {
        const data = {};
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                try {
                    data[key] = JSON.parse(localStorage[key]);
                } catch {
                    data[key] = localStorage[key];
                }
            }
        }
        return JSON.stringify(data, null, 2);
    },

    /**
     * Import data from JSON
     * @param {string} jsonString - JSON string to import
     * @returns {boolean} Success status
     */
    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            for (let key in data) {
                this.set(key, data[key]);
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    },

    /**
     * Backup specific keys
     * @param {Array<string>} keys - Keys to backup
     * @returns {Object} Backup object
     */
    backup(keys) {
        const backup = {};
        keys.forEach(key => {
            if (this.has(key)) {
                backup[key] = this.get(key);
            }
        });
        return backup;
    },

    /**
     * Restore from backup
     * @param {Object} backup - Backup object
     * @returns {boolean} Success status
     */
    restore(backup) {
        try {
            for (let key in backup) {
                this.set(key, backup[key]);
            }
            return true;
        } catch (error) {
            console.error('Error restoring backup:', error);
            return false;
        }
    },

    /**
     * Get tasks from storage
     * @returns {Array} Array of tasks
     */
    getTasks() {
        return this.get(CONFIG.STORAGE_KEYS.TASKS, []);
    },

    /**
     * Save tasks to storage
     * @param {Array} tasks - Tasks array
     * @returns {boolean} Success status
     */
    saveTasks(tasks) {
        return this.set(CONFIG.STORAGE_KEYS.TASKS, tasks);
    },

    /**
     * Get meals from storage
     * @returns {Object} Meals object
     */
    getMeals() {
        return this.get(CONFIG.STORAGE_KEYS.MEALS, {
            breakfast: [],
            lunch: [],
            dinner: [],
            snacks: [],
            exercise: []
        });
    },

    /**
     * Save meals to storage
     * @param {Object} meals - Meals object
     * @returns {boolean} Success status
     */
    saveMeals(meals) {
        return this.set(CONFIG.STORAGE_KEYS.MEALS, meals);
    },

    /**
     * Get calorie budget from storage
     * @returns {number} Calorie budget
     */
    getCalorieBudget() {
        return this.get(CONFIG.STORAGE_KEYS.BUDGET, CONFIG.DEFAULTS.CALORIE_BUDGET);
    },

    /**
     * Save calorie budget to storage
     * @param {number} budget - Calorie budget
     * @returns {boolean} Success status
     */
    saveCalorieBudget(budget) {
        return this.set(CONFIG.STORAGE_KEYS.BUDGET, budget);
    },

    /**
     * Get books from storage
     * @returns {Array} Array of books
     */
    getBooks() {
        return this.get(CONFIG.STORAGE_KEYS.BOOKS, []);
    },

    /**
     * Save books to storage
     * @param {Array} books - Books array
     * @returns {boolean} Success status
     */
    saveBooks(books) {
        return this.set(CONFIG.STORAGE_KEYS.BOOKS, books);
    },

    /**
     * Get game stats from storage
     * @returns {Object} Game statistics
     */
    getGameStats() {
        return this.get(CONFIG.STORAGE_KEYS.GAME_STATS, {
            gamesPlayed: 0,
            wins: 0,
            losses: 0,
            ties: 0
        });
    },

    /**
     * Save game stats to storage
     * @param {Object} stats - Game statistics
     * @returns {boolean} Success status
     */
    saveGameStats(stats) {
        return this.set(CONFIG.STORAGE_KEYS.GAME_STATS, stats);
    },

    /**
     * Get user name from storage
     * @returns {string} User name
     */
    getUserName() {
        return this.get(CONFIG.STORAGE_KEYS.USER_NAME, CONFIG.DEFAULTS.USER_NAME);
    },

    /**
     * Save user name to storage
     * @param {string} name - User name
     * @returns {boolean} Success status
     */
    saveUserName(name) {
        return this.set(CONFIG.STORAGE_KEYS.USER_NAME, name);
    },

    /**
     * Get theme from storage
     * @returns {string} Theme ('light' or 'dark')
     */
    getTheme() {
        return this.get(CONFIG.STORAGE_KEYS.THEME, CONFIG.DEFAULTS.THEME);
    },

    /**
     * Save theme to storage
     * @param {string} theme - Theme ('light' or 'dark')
     * @returns {boolean} Success status
     */
    saveTheme(theme) {
        return this.set(CONFIG.STORAGE_KEYS.THEME, theme);
    },

    /**
     * Clear all app data
     * @returns {boolean} Success status
     */
    clearAppData() {
        try {
            Object.values(CONFIG.STORAGE_KEYS).forEach(key => {
                this.remove(key);
            });
            return true;
        } catch (error) {
            console.error('Error clearing app data:', error);
            return false;
        }
    },

    /**
     * Check if storage is available
     * @returns {boolean} True if localStorage is available
     */
    isAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch {
            return false;
        }
    },

    /**
     * Get storage quota info (if available)
     * @returns {Promise<Object>} Storage quota information
     */
    async getQuota() {
        if (navigator.storage && navigator.storage.estimate) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                    usage: estimate.usage,
                    quota: estimate.quota,
                    percentUsed: ((estimate.usage / estimate.quota) * 100).toFixed(2)
                };
            } catch (error) {
                console.error('Error getting storage quota:', error);
                return null;
            }
        }
        return null;
    }
};

// Freeze the StorageService object
Object.freeze(StorageService);


