/* ============================================
   PRODUCTIVITY DASHBOARD - VALIDATION UTILITIES
   Input validation functions
   ============================================ */

const Validation = {
    /**
     * Validate task data
     * @param {Object} task - Task object to validate
     * @returns {Object} Validation result {isValid, errors}
     */
    validateTask(task) {
        const errors = [];
        
        // Title validation
        if (!task.title || task.title.trim().length === 0) {
            errors.push('Task title is required');
        } else if (task.title.length < CONFIG.VALIDATION.MIN_TASK_TITLE_LENGTH) {
            errors.push(`Task title must be at least ${CONFIG.VALIDATION.MIN_TASK_TITLE_LENGTH} characters`);
        } else if (task.title.length > CONFIG.VALIDATION.MAX_TASK_TITLE_LENGTH) {
            errors.push(`Task title must not exceed ${CONFIG.VALIDATION.MAX_TASK_TITLE_LENGTH} characters`);
        }
        
        // Priority validation
        if (task.priority && !Object.values(CONFIG.TASK_PRIORITIES).includes(task.priority)) {
            errors.push('Invalid task priority');
        }
        
        // Due date validation
        if (task.dueDate && !this.isValidDate(task.dueDate)) {
            errors.push('Invalid due date');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Validate meal entry data
     * @param {Object} entry - Meal entry object to validate
     * @returns {Object} Validation result {isValid, errors}
     */
    validateMealEntry(entry) {
        const errors = [];
        
        // Name validation
        if (!entry.name || entry.name.trim().length === 0) {
            errors.push('Entry name is required');
        }
        
        // Calories validation
        if (entry.calories === undefined || entry.calories === null) {
            errors.push('Calories value is required');
        } else if (isNaN(entry.calories)) {
            errors.push('Calories must be a number');
        } else if (entry.calories < CONFIG.VALIDATION.MIN_CALORIES) {
            errors.push(`Calories must be at least ${CONFIG.VALIDATION.MIN_CALORIES}`);
        } else if (entry.calories > CONFIG.VALIDATION.MAX_CALORIES) {
            errors.push(`Calories must not exceed ${CONFIG.VALIDATION.MAX_CALORIES}`);
        }
        
        // Category validation
        if (entry.category && !Object.values(CONFIG.MEAL_CATEGORIES).includes(entry.category)) {
            errors.push('Invalid meal category');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Validate book data
     * @param {Object} book - Book object to validate
     * @returns {Object} Validation result {isValid, errors}
     */
    validateBook(book) {
        const errors = [];
        
        // Title validation
        if (!book.title || book.title.trim().length === 0) {
            errors.push('Book title is required');
        } else if (book.title.length > CONFIG.VALIDATION.MAX_BOOK_TITLE_LENGTH) {
            errors.push(`Book title must not exceed ${CONFIG.VALIDATION.MAX_BOOK_TITLE_LENGTH} characters`);
        }
        
        // Author validation
        if (!book.author || book.author.trim().length === 0) {
            errors.push('Author name is required');
        }
        
        // Total pages validation
        if (!book.totalPages || isNaN(book.totalPages)) {
            errors.push('Total pages must be a number');
        } else if (book.totalPages < CONFIG.VALIDATION.MIN_PAGES) {
            errors.push(`Total pages must be at least ${CONFIG.VALIDATION.MIN_PAGES}`);
        } else if (book.totalPages > CONFIG.VALIDATION.MAX_PAGES) {
            errors.push(`Total pages must not exceed ${CONFIG.VALIDATION.MAX_PAGES}`);
        }
        
        // Current page validation
        if (book.currentPage !== undefined) {
            if (isNaN(book.currentPage)) {
                errors.push('Current page must be a number');
            } else if (book.currentPage < 0) {
                errors.push('Current page cannot be negative');
            } else if (book.currentPage > book.totalPages) {
                errors.push('Current page cannot exceed total pages');
            }
        }
        
        // Status validation
        if (book.status && !Object.values(CONFIG.BOOK_STATUS).includes(book.status)) {
            errors.push('Invalid book status');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Validate calorie budget
     * @param {number} budget - Budget value to validate
     * @returns {Object} Validation result {isValid, errors}
     */
    validateCalorieBudget(budget) {
        const errors = [];
        
        if (budget === undefined || budget === null) {
            errors.push('Budget value is required');
        } else if (isNaN(budget)) {
            errors.push('Budget must be a number');
        } else if (budget < CONFIG.VALIDATION.MIN_CALORIES) {
            errors.push(`Budget must be at least ${CONFIG.VALIDATION.MIN_CALORIES}`);
        } else if (budget > CONFIG.VALIDATION.MAX_CALORIES) {
            errors.push(`Budget must not exceed ${CONFIG.VALIDATION.MAX_CALORIES}`);
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Validate email address
     * @param {string} email - Email to validate
     * @returns {boolean} True if valid
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * Validate URL
     * @param {string} url - URL to validate
     * @returns {boolean} True if valid
     */
    isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    },

    /**
     * Validate date string
     * @param {string} dateString - Date string to validate
     * @returns {boolean} True if valid
     */
    isValidDate(dateString) {
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
    },

    /**
     * Validate phone number (basic)
     * @param {string} phone - Phone number to validate
     * @returns {boolean} True if valid
     */
    isValidPhone(phone) {
        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
    },

    /**
     * Sanitize string input
     * @param {string} input - Input to sanitize
     * @returns {string} Sanitized input
     */
    sanitizeInput(input) {
        if (typeof input !== 'string') return input;
        
        // Remove HTML tags
        const temp = document.createElement('div');
        temp.textContent = input;
        return temp.innerHTML.trim();
    },

    /**
     * Validate number range
     * @param {number} value - Value to validate
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @returns {boolean} True if valid
     */
    isInRange(value, min, max) {
        return !isNaN(value) && value >= min && value <= max;
    },

    /**
     * Validate required fields
     * @param {Object} data - Data object
     * @param {Array} requiredFields - Array of required field names
     * @returns {Object} Validation result {isValid, errors}
     */
    validateRequiredFields(data, requiredFields) {
        const errors = [];
        
        requiredFields.forEach(field => {
            if (!data[field] || (typeof data[field] === 'string' && data[field].trim().length === 0)) {
                errors.push(`${field} is required`);
            }
        });
        
        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Validate string length
     * @param {string} str - String to validate
     * @param {number} min - Minimum length
     * @param {number} max - Maximum length
     * @returns {boolean} True if valid
     */
    isValidLength(str, min, max) {
        if (typeof str !== 'string') return false;
        const length = str.trim().length;
        return length >= min && length <= max;
    },

    /**
     * Check if value is a positive number
     * @param {*} value - Value to check
     * @returns {boolean} True if positive number
     */
    isPositiveNumber(value) {
        return !isNaN(value) && Number(value) > 0;
    },

    /**
     * Check if value is a non-negative number
     * @param {*} value - Value to check
     * @returns {boolean} True if non-negative number
     */
    isNonNegativeNumber(value) {
        return !isNaN(value) && Number(value) >= 0;
    },

    /**
     * Validate password strength (basic)
     * @param {string} password - Password to validate
     * @returns {Object} Validation result {isValid, strength, errors}
     */
    validatePassword(password) {
        const errors = [];
        let strength = 0;
        
        if (password.length < 8) {
            errors.push('Password must be at least 8 characters');
        } else {
            strength++;
        }
        
        if (!/[a-z]/.test(password)) {
            errors.push('Password must contain lowercase letters');
        } else {
            strength++;
        }
        
        if (!/[A-Z]/.test(password)) {
            errors.push('Password must contain uppercase letters');
        } else {
            strength++;
        }
        
        if (!/\d/.test(password)) {
            errors.push('Password must contain numbers');
        } else {
            strength++;
        }
        
        if (!/[!@#$%^&*]/.test(password)) {
            errors.push('Password must contain special characters');
        } else {
            strength++;
        }
        
        return {
            isValid: errors.length === 0,
            strength: ['weak', 'fair', 'good', 'strong', 'very strong'][strength - 1] || 'weak',
            errors
        };
    }
};

// Freeze the Validation object
Object.freeze(Validation);


