/* ============================================
   PRODUCTIVITY DASHBOARD - CONFIGURATION
   Application constants and configuration
   ============================================ */

const CONFIG = {
    // Application Info
    APP_NAME: 'Productivity Hub',
    VERSION: '1.0.0',
    
    // Storage Keys
    STORAGE_KEYS: {
        TASKS: 'productivity_tasks',
        MEALS: 'productivity_meals',
        BUDGET: 'productivity_budget',
        BOOKS: 'productivity_books',
        GAME_STATS: 'productivity_game_stats',
        USER_NAME: 'productivity_user_name',
        THEME: 'productivity_theme'
    },
    
    // Default Values
    DEFAULTS: {
        CALORIE_BUDGET: 2000,
        USER_NAME: 'User',
        THEME: 'light'
    },
    
    // Task Priorities
    TASK_PRIORITIES: {
        LOW: 'low',
        MEDIUM: 'medium',
        HIGH: 'high'
    },
    
    // Task Filters
    TASK_FILTERS: {
        ALL: 'all',
        ACTIVE: 'active',
        COMPLETED: 'completed'
    },
    
    // Task Sort Options
    TASK_SORT: {
        DATE_DESC: 'date-desc',
        DATE_ASC: 'date-asc',
        PRIORITY_DESC: 'priority-desc',
        PRIORITY_ASC: 'priority-asc'
    },
    
    // Meal Categories
    MEAL_CATEGORIES: {
        BREAKFAST: 'breakfast',
        LUNCH: 'lunch',
        DINNER: 'dinner',
        SNACKS: 'snacks',
        EXERCISE: 'exercise'
    },
    
    // Book Status
    BOOK_STATUS: {
        WISHLIST: 'wishlist',
        READING: 'reading',
        COMPLETED: 'completed'
    },
    
    // Game Options
    GAME_OPTIONS: ['Rock', 'Paper', 'Scissors'],
    
    // Game Settings
    GAME_SETTINGS: {
        WINNING_SCORE: 3
    },
    
    // Date Formats
    DATE_FORMATS: {
        DISPLAY: 'MMM DD, YYYY',
        INPUT: 'YYYY-MM-DD',
        TIMESTAMP: 'YYYY-MM-DD HH:mm:ss'
    },
    
    // Animation Durations (ms)
    ANIMATIONS: {
        FAST: 150,
        BASE: 200,
        SLOW: 300
    },
    
    // Validation Rules
    VALIDATION: {
        MIN_TASK_TITLE_LENGTH: 3,
        MAX_TASK_TITLE_LENGTH: 100,
        MIN_BOOK_TITLE_LENGTH: 1,
        MAX_BOOK_TITLE_LENGTH: 200,
        MIN_CALORIES: 0,
        MAX_CALORIES: 10000,
        MIN_PAGES: 1,
        MAX_PAGES: 10000
    }
};

// Freeze the config object to prevent modifications
Object.freeze(CONFIG);


