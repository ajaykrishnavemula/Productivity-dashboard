/* ============================================
   PRODUCTIVITY DASHBOARD - DATE UTILITIES
   Date formatting and manipulation functions
   ============================================ */

const DateUtils = {
    /**
     * Format date to readable string
     * @param {Date|string} date - Date to format
     * @param {string} format - Format type ('short', 'long', 'time', 'datetime')
     * @returns {string} Formatted date string
     */
    formatDate(date, format = 'short') {
        const d = new Date(date);
        
        if (isNaN(d.getTime())) {
            return 'Invalid Date';
        }
        
        const options = {
            short: { month: 'short', day: 'numeric', year: 'numeric' },
            long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
            time: { hour: '2-digit', minute: '2-digit' },
            datetime: { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }
        };
        
        return d.toLocaleDateString('en-US', options[format] || options.short);
    },

    /**
     * Format date for input field (YYYY-MM-DD)
     * @param {Date|string} date - Date to format
     * @returns {string} Formatted date string
     */
    formatForInput(date) {
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        
        return `${year}-${month}-${day}`;
    },

    /**
     * Get current date formatted for input
     * @returns {string} Current date in YYYY-MM-DD format
     */
    getCurrentDate() {
        return this.formatForInput(new Date());
    },

    /**
     * Get current time formatted
     * @returns {string} Current time in HH:MM format
     */
    getCurrentTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    },

    /**
     * Get relative time string (e.g., "2 hours ago")
     * @param {Date|string} date - Date to compare
     * @returns {string} Relative time string
     */
    getRelativeTime(date) {
        const d = new Date(date);
        const now = new Date();
        const diffMs = now - d;
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHour = Math.floor(diffMin / 60);
        const diffDay = Math.floor(diffHour / 24);
        const diffWeek = Math.floor(diffDay / 7);
        const diffMonth = Math.floor(diffDay / 30);
        const diffYear = Math.floor(diffDay / 365);
        
        if (diffSec < 60) return 'just now';
        if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
        if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
        if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
        if (diffWeek < 4) return `${diffWeek} week${diffWeek > 1 ? 's' : ''} ago`;
        if (diffMonth < 12) return `${diffMonth} month${diffMonth > 1 ? 's' : ''} ago`;
        return `${diffYear} year${diffYear > 1 ? 's' : ''} ago`;
    },

    /**
     * Check if date is today
     * @param {Date|string} date - Date to check
     * @returns {boolean} True if date is today
     */
    isToday(date) {
        const d = new Date(date);
        const today = new Date();
        return d.toDateString() === today.toDateString();
    },

    /**
     * Check if date is tomorrow
     * @param {Date|string} date - Date to check
     * @returns {boolean} True if date is tomorrow
     */
    isTomorrow(date) {
        const d = new Date(date);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return d.toDateString() === tomorrow.toDateString();
    },

    /**
     * Check if date is in the past
     * @param {Date|string} date - Date to check
     * @returns {boolean} True if date is in the past
     */
    isPast(date) {
        const d = new Date(date);
        const now = new Date();
        return d < now;
    },

    /**
     * Check if date is in the future
     * @param {Date|string} date - Date to check
     * @returns {boolean} True if date is in the future
     */
    isFuture(date) {
        const d = new Date(date);
        const now = new Date();
        return d > now;
    },

    /**
     * Get days until date
     * @param {Date|string} date - Target date
     * @returns {number} Number of days until date (negative if past)
     */
    getDaysUntil(date) {
        const d = new Date(date);
        const now = new Date();
        const diffTime = d - now;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    /**
     * Get days between two dates
     * @param {Date|string} date1 - First date
     * @param {Date|string} date2 - Second date
     * @returns {number} Number of days between dates
     */
    getDaysBetween(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    /**
     * Add days to date
     * @param {Date|string} date - Base date
     * @param {number} days - Number of days to add
     * @returns {Date} New date
     */
    addDays(date, days) {
        const d = new Date(date);
        d.setDate(d.getDate() + days);
        return d;
    },

    /**
     * Subtract days from date
     * @param {Date|string} date - Base date
     * @param {number} days - Number of days to subtract
     * @returns {Date} New date
     */
    subtractDays(date, days) {
        return this.addDays(date, -days);
    },

    /**
     * Get start of day
     * @param {Date|string} date - Date
     * @returns {Date} Start of day
     */
    getStartOfDay(date) {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
    },

    /**
     * Get end of day
     * @param {Date|string} date - Date
     * @returns {Date} End of day
     */
    getEndOfDay(date) {
        const d = new Date(date);
        d.setHours(23, 59, 59, 999);
        return d;
    },

    /**
     * Get day name
     * @param {Date|string} date - Date
     * @returns {string} Day name (e.g., "Monday")
     */
    getDayName(date) {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { weekday: 'long' });
    },

    /**
     * Get month name
     * @param {Date|string} date - Date
     * @returns {string} Month name (e.g., "January")
     */
    getMonthName(date) {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { month: 'long' });
    },

    /**
     * Get greeting based on time of day
     * @returns {string} Greeting message
     */
    getGreeting() {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    },

    /**
     * Format duration in milliseconds to readable string
     * @param {number} ms - Duration in milliseconds
     * @returns {string} Formatted duration
     */
    formatDuration(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (days > 0) return `${days}d ${hours % 24}h`;
        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    },

    /**
     * Check if date is within range
     * @param {Date|string} date - Date to check
     * @param {Date|string} startDate - Start of range
     * @param {Date|string} endDate - End of range
     * @returns {boolean} True if date is within range
     */
    isWithinRange(date, startDate, endDate) {
        const d = new Date(date);
        const start = new Date(startDate);
        const end = new Date(endDate);
        return d >= start && d <= end;
    },

    /**
     * Get week number of year
     * @param {Date|string} date - Date
     * @returns {number} Week number
     */
    getWeekNumber(date) {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + 4 - (d.getDay() || 7));
        const yearStart = new Date(d.getFullYear(), 0, 1);
        return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    },

    /**
     * Get timestamp
     * @param {Date|string} date - Date (optional, defaults to now)
     * @returns {number} Unix timestamp
     */
    getTimestamp(date = new Date()) {
        return new Date(date).getTime();
    }
};

// Freeze the DateUtils object
Object.freeze(DateUtils);


