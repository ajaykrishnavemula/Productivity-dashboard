/* ============================================
   PRODUCTIVITY DASHBOARD - LIBRARY MANAGER MODULE
   Reading list and book tracking
   ============================================ */

const LibraryManager = (() => {
    // Private state
    let books = [];
    let currentFilter = 'all';
    let editingBookId = null;

    // DOM elements
    let booksContainer;
    let bookModal;
    let bookForm;
    let bookTitleInput;
    let bookAuthorInput;
    let bookPagesInput;
    let bookStatusInput;
    let addBookBtn;
    let closeBookModalBtn;
    let cancelBookBtn;
    let saveBookBtn;
    let filterBtns;
    let modalTitle;
    let totalBooksEl;
    let readBooksEl;
    let readingBooksEl;

    /**
     * Initialize library manager
     */
    function init() {
        cacheDOM();
        bindEvents();
        loadBooks();
        render();
    }

    /**
     * Cache DOM elements
     */
    function cacheDOM() {
        booksContainer = document.getElementById('books-container');
        bookModal = document.getElementById('book-modal');
        bookForm = document.getElementById('book-form');
        bookTitleInput = document.getElementById('book-title');
        bookAuthorInput = document.getElementById('book-author');
        bookPagesInput = document.getElementById('book-pages');
        bookStatusInput = document.getElementById('book-status');
        addBookBtn = document.getElementById('add-book-btn');
        closeBookModalBtn = document.getElementById('close-book-modal');
        cancelBookBtn = document.getElementById('cancel-book-btn');
        saveBookBtn = document.getElementById('save-book-btn');
        filterBtns = document.querySelectorAll('.library-filter-btn');
        modalTitle = document.getElementById('book-modal-title');
        totalBooksEl = document.getElementById('total-books');
        readBooksEl = document.getElementById('read-books');
        readingBooksEl = document.getElementById('reading-books');
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Add book button
        if (addBookBtn) {
            addBookBtn.addEventListener('click', openAddModal);
        }

        // Modal close buttons
        if (closeBookModalBtn) {
            closeBookModalBtn.addEventListener('click', closeModal);
        }
        if (cancelBookBtn) {
            cancelBookBtn.addEventListener('click', closeModal);
        }

        // Form submission
        if (bookForm) {
            bookForm.addEventListener('submit', handleFormSubmit);
        }

        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', handleFilterClick);
        });

        // Close modal on backdrop click
        if (bookModal) {
            bookModal.addEventListener('click', (e) => {
                if (e.target === bookModal) {
                    closeModal();
                }
            });
        }

        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && bookModal?.classList.contains('active')) {
                closeModal();
            }
        });
    }

    /**
     * Load books from storage
     */
    function loadBooks() {
        books = StorageService.getBooks();
        EventBus.emit(EVENTS.BOOKS_LOADED, { count: books.length });
    }

    /**
     * Save books to storage
     */
    function saveBooks() {
        StorageService.saveBooks(books);
        EventBus.emit(EVENTS.DATA_SAVED, { type: 'books' });
    }

    /**
     * Open add book modal
     */
    function openAddModal() {
        editingBookId = null;
        bookForm.reset();
        if (modalTitle) {
            modalTitle.textContent = 'Add New Book';
        }
        if (saveBookBtn) {
            saveBookBtn.textContent = 'Save Book';
        }
        openModal();
    }

    /**
     * Open edit book modal
     * @param {string} bookId - Book ID to edit
     */
    function openEditModal(bookId) {
        const book = books.find(b => b.id === bookId);
        if (!book) return;

        editingBookId = bookId;
        bookTitleInput.value = book.title;
        bookAuthorInput.value = book.author;
        bookPagesInput.value = book.pages || '';
        bookStatusInput.value = book.status;

        if (modalTitle) {
            modalTitle.textContent = 'Edit Book';
        }
        if (saveBookBtn) {
            saveBookBtn.textContent = 'Update Book';
        }
        openModal();
    }

    /**
     * Open modal
     */
    function openModal() {
        if (bookModal) {
            bookModal.classList.add('active');
            bookTitleInput?.focus();
            EventBus.emit(EVENTS.MODAL_OPENED, { type: 'book' });
        }
    }

    /**
     * Close modal
     */
    function closeModal() {
        if (bookModal) {
            bookModal.classList.remove('active');
            bookForm.reset();
            editingBookId = null;
            EventBus.emit(EVENTS.MODAL_CLOSED, { type: 'book' });
        }
    }

    /**
     * Handle form submission
     * @param {Event} e - Submit event
     */
    function handleFormSubmit(e) {
        e.preventDefault();

        const bookData = {
            title: bookTitleInput.value.trim(),
            author: bookAuthorInput.value.trim(),
            pages: bookPagesInput.value ? parseInt(bookPagesInput.value, 10) : null,
            status: bookStatusInput.value
        };

        // Validate book data
        const validation = Validation.validateBook(bookData);
        if (!validation.isValid) {
            alert(validation.errors.join('\n'));
            return;
        }

        if (editingBookId) {
            updateBook(editingBookId, bookData);
        } else {
            addBook(bookData);
        }

        closeModal();
    }

    /**
     * Add new book
     * @param {Object} bookData - Book data
     */
    function addBook(bookData) {
        const book = {
            id: Helpers.generateId(),
            ...bookData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        books.unshift(book);
        saveBooks();
        render();

        EventBus.emit(EVENTS.BOOK_ADDED, book);
        Helpers.showNotification('Book added successfully!', 'success');
    }

    /**
     * Update existing book
     * @param {string} bookId - Book ID
     * @param {Object} bookData - Updated book data
     */
    function updateBook(bookId, bookData) {
        const index = books.findIndex(b => b.id === bookId);
        if (index === -1) return;

        books[index] = {
            ...books[index],
            ...bookData,
            updatedAt: new Date().toISOString()
        };

        saveBooks();
        render();

        EventBus.emit(EVENTS.BOOK_UPDATED, books[index]);
        Helpers.showNotification('Book updated successfully!', 'success');
    }

    /**
     * Delete book
     * @param {string} bookId - Book ID
     */
    function deleteBook(bookId) {
        if (!confirm('Are you sure you want to delete this book?')) {
            return;
        }

        const index = books.findIndex(b => b.id === bookId);
        if (index === -1) return;

        const deletedBook = books.splice(index, 1)[0];
        saveBooks();
        render();

        EventBus.emit(EVENTS.BOOK_DELETED, deletedBook);
        Helpers.showNotification('Book deleted successfully!', 'success');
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
     * Get filtered books
     * @returns {Array} Filtered books
     */
    function getFilteredBooks() {
        if (currentFilter === 'all') {
            return books;
        }
        return books.filter(b => b.status === currentFilter);
    }

    /**
     * Update statistics display
     */
    function updateStats() {
        const total = books.length;
        const read = books.filter(b => b.status === 'read').length;
        const reading = books.filter(b => b.status === 'reading').length;

        if (totalBooksEl) {
            totalBooksEl.textContent = total;
        }
        if (readBooksEl) {
            readBooksEl.textContent = read;
        }
        if (readingBooksEl) {
            readingBooksEl.textContent = reading;
        }
    }

    /**
     * Render books
     */
    function render() {
        if (!booksContainer) return;

        const filtered = getFilteredBooks();

        if (filtered.length === 0) {
            booksContainer.innerHTML = '<p class="empty-state">No books found</p>';
            updateStats();
            return;
        }

        booksContainer.innerHTML = filtered.map(book => createBookHTML(book)).join('');

        // Bind book action events
        bindBookActions();
        updateStats();
    }

    /**
     * Create book HTML
     * @param {Object} book - Book object
     * @returns {string} Book HTML
     */
    function createBookHTML(book) {
        const statusEmoji = {
            'want-to-read': '📚',
            'reading': '📖',
            'read': '✅'
        };

        const statusLabel = {
            'want-to-read': 'Want to Read',
            'reading': 'Currently Reading',
            'read': 'Finished'
        };

        return `
            <div class="book-card status-${book.status}" data-book-id="${book.id}">
                <div class="book-header">
                    <div class="book-icon">${statusEmoji[book.status]}</div>
                    <div class="book-info">
                        <h3 class="book-title">${Helpers.escapeHtml(book.title)}</h3>
                        <p class="book-author">by ${Helpers.escapeHtml(book.author)}</p>
                    </div>
                </div>
                <div class="book-details">
                    <div class="book-meta">
                        <span class="book-status">${statusLabel[book.status]}</span>
                        ${book.pages ? `<span class="book-pages">${book.pages} pages</span>` : ''}
                    </div>
                    <div class="book-actions">
                        <button class="book-action-btn edit" data-action="edit" title="Edit book">✏️</button>
                        <button class="book-action-btn delete" data-action="delete" title="Delete book">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Bind book action events
     */
    function bindBookActions() {
        booksContainer.querySelectorAll('.book-card').forEach(card => {
            const bookId = card.dataset.bookId;

            // Edit book
            const editBtn = card.querySelector('[data-action="edit"]');
            if (editBtn) {
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openEditModal(bookId);
                });
            }

            // Delete book
            const deleteBtn = card.querySelector('[data-action="delete"]');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteBook(bookId);
                });
            }
        });
    }

    /**
     * Get library statistics
     * @returns {Object} Library statistics
     */
    function getStats() {
        const total = books.length;
        const read = books.filter(b => b.status === 'read').length;
        const reading = books.filter(b => b.status === 'reading').length;
        const wantToRead = books.filter(b => b.status === 'want-to-read').length;
        
        const totalPages = books
            .filter(b => b.pages && b.status === 'read')
            .reduce((sum, book) => sum + book.pages, 0);

        return {
            total,
            read,
            reading,
            wantToRead,
            totalPages,
            completionRate: total > 0 ? ((read / total) * 100).toFixed(1) : 0
        };
    }

    /**
     * Get reading progress
     * @returns {Object} Reading progress data
     */
    function getReadingProgress() {
        const monthlyData = {};
        
        books.forEach(book => {
            if (book.status === 'read' && book.updatedAt) {
                const date = new Date(book.updatedAt);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                
                if (!monthlyData[monthKey]) {
                    monthlyData[monthKey] = {
                        month: DateUtils.formatDate(date, 'month-year'),
                        count: 0,
                        pages: 0
                    };
                }
                
                monthlyData[monthKey].count++;
                if (book.pages) {
                    monthlyData[monthKey].pages += book.pages;
                }
            }
        });

        return Object.values(monthlyData).sort((a, b) => 
            new Date(a.month) - new Date(b.month)
        );
    }

    // Public API
    return {
        init,
        render,
        getStats,
        getReadingProgress,
        getBooks: () => books
    };
})();


