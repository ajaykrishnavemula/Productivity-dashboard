/* ============================================
   PRODUCTIVITY DASHBOARD - NAVIGATION MODULE
   View switching and navigation management
   ============================================ */

const Navigation = (() => {
    // Private state
    let currentView = 'overview';
    
    // DOM elements
    let navItems;
    let contentSections;
    let viewTitle;
    let mobileMenuToggle;
    let sidebar;
    let sidebarBackdrop;

    /**
     * Initialize navigation
     */
    function init() {
        cacheDOM();
        bindEvents();
        updateCurrentDate();
        setInterval(updateCurrentDate, 60000); // Update every minute
    }

    /**
     * Cache DOM elements
     */
    function cacheDOM() {
        navItems = document.querySelectorAll('.nav-item');
        contentSections = document.querySelectorAll('.content-section');
        viewTitle = document.getElementById('current-view-title');
        mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        sidebar = document.querySelector('.sidebar');
        sidebarBackdrop = document.querySelector('.sidebar-backdrop');
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Navigation item clicks
        navItems.forEach(item => {
            item.addEventListener('click', handleNavClick);
        });

        // Mobile menu toggle
        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', toggleMobileMenu);
        }

        // Sidebar backdrop click
        if (sidebarBackdrop) {
            sidebarBackdrop.addEventListener('click', closeMobileMenu);
        }

        // Close mobile menu on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar?.classList.contains('open')) {
                closeMobileMenu();
            }
        });

        // Handle browser back/forward
        window.addEventListener('popstate', handlePopState);
    }

    /**
     * Handle navigation item click
     * @param {Event} e - Click event
     */
    function handleNavClick(e) {
        const navItem = e.currentTarget;
        const view = navItem.dataset.view;
        
        if (view && view !== currentView) {
            switchView(view);
            closeMobileMenu();
        }
    }

    /**
     * Switch to a different view
     * @param {string} view - View name to switch to
     */
    function switchView(view) {
        // Update active nav item
        navItems.forEach(item => {
            if (item.dataset.view === view) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Update content sections
        contentSections.forEach(section => {
            if (section.id === `${view}-section`) {
                section.classList.add('active');
            } else {
                section.classList.remove('active');
            }
        });

        // Update view title
        updateViewTitle(view);

        // Update current view
        const previousView = currentView;
        currentView = view;

        // Update URL hash (optional)
        if (history.pushState) {
            history.pushState({ view }, '', `#${view}`);
        } else {
            window.location.hash = view;
        }

        // Emit view changed event
        EventBus.emit(EVENTS.VIEW_CHANGED, {
            from: previousView,
            to: view
        });
    }

    /**
     * Update view title
     * @param {string} view - View name
     */
    function updateViewTitle(view) {
        const titles = {
            overview: 'Overview',
            todo: 'Tasks',
            calorie: 'Calorie Tracker',
            games: 'Games',
            library: 'Reading List'
        };

        if (viewTitle) {
            viewTitle.textContent = titles[view] || 'Dashboard';
        }
    }

    /**
     * Update current date display
     */
    function updateCurrentDate() {
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            const greeting = DateUtils.getGreeting();
            const date = DateUtils.formatDate(new Date(), 'long');
            dateElement.textContent = `${greeting} • ${date}`;
        }
    }

    /**
     * Toggle mobile menu
     */
    function toggleMobileMenu() {
        if (sidebar) {
            sidebar.classList.toggle('open');
        }
        if (sidebarBackdrop) {
            sidebarBackdrop.classList.toggle('active');
        }
    }

    /**
     * Close mobile menu
     */
    function closeMobileMenu() {
        if (sidebar) {
            sidebar.classList.remove('open');
        }
        if (sidebarBackdrop) {
            sidebarBackdrop.classList.remove('active');
        }
    }

    /**
     * Handle browser back/forward
     * @param {PopStateEvent} e - Pop state event
     */
    function handlePopState(e) {
        if (e.state && e.state.view) {
            switchView(e.state.view);
        } else {
            // Try to get view from hash
            const hash = window.location.hash.slice(1);
            if (hash) {
                switchView(hash);
            }
        }
    }

    /**
     * Get current view
     * @returns {string} Current view name
     */
    function getCurrentView() {
        return currentView;
    }

    /**
     * Navigate to specific view programmatically
     * @param {string} view - View name
     */
    function navigateTo(view) {
        switchView(view);
    }

    /**
     * Update badge count
     * @param {string} view - View name
     * @param {number} count - Badge count
     */
    function updateBadge(view, count) {
        const badge = document.querySelector(`[data-view="${view}"] .nav-badge`);
        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'block' : 'none';
        }
    }

    // Public API
    return {
        init,
        getCurrentView,
        navigateTo,
        updateBadge,
        closeMobileMenu
    };
})();


