/* ============================================
   PRODUCTIVITY DASHBOARD - GAME ENGINE MODULE
   Rock Paper Scissors game logic
   ============================================ */

const GameEngine = (() => {
    // Private state
    let playerScore = 0;
    let computerScore = 0;
    let roundsPlayed = 0;
    let gameHistory = [];
    let currentRound = null;

    // Game choices
    const CHOICES = {
        ROCK: 'rock',
        PAPER: 'paper',
        SCISSORS: 'scissors'
    };

    const CHOICE_EMOJIS = {
        rock: '🪨',
        paper: '📄',
        scissors: '✂️'
    };

    // DOM elements
    let gameContainer;
    let choiceButtons;
    let playerScoreEl;
    let computerScoreEl;
    let roundsPlayedEl;
    let resultMessageEl;
    let playerChoiceEl;
    let computerChoiceEl;
    let resetBtn;
    let historyContainer;

    /**
     * Initialize game engine
     */
    function init() {
        cacheDOM();
        bindEvents();
        loadGameData();
        render();
    }

    /**
     * Cache DOM elements
     */
    function cacheDOM() {
        gameContainer = document.getElementById('game-container');
        choiceButtons = document.querySelectorAll('.choice-btn');
        playerScoreEl = document.getElementById('player-score');
        computerScoreEl = document.getElementById('computer-score');
        roundsPlayedEl = document.getElementById('rounds-played');
        resultMessageEl = document.getElementById('result-message');
        playerChoiceEl = document.getElementById('player-choice');
        computerChoiceEl = document.getElementById('computer-choice');
        resetBtn = document.getElementById('reset-game-btn');
        historyContainer = document.getElementById('game-history');
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Choice buttons
        choiceButtons.forEach(btn => {
            btn.addEventListener('click', handleChoiceClick);
        });

        // Reset button
        if (resetBtn) {
            resetBtn.addEventListener('click', handleReset);
        }
    }

    /**
     * Load game data from storage
     */
    function loadGameData() {
        const savedData = StorageService.get(CONFIG.STORAGE_KEYS.GAME_DATA, {
            playerScore: 0,
            computerScore: 0,
            roundsPlayed: 0,
            history: []
        });

        playerScore = savedData.playerScore;
        computerScore = savedData.computerScore;
        roundsPlayed = savedData.roundsPlayed;
        gameHistory = savedData.history || [];

        EventBus.emit(EVENTS.GAME_LOADED, { rounds: roundsPlayed });
    }

    /**
     * Save game data to storage
     */
    function saveGameData() {
        const gameData = {
            playerScore,
            computerScore,
            roundsPlayed,
            history: gameHistory.slice(-20) // Keep last 20 rounds
        };

        StorageService.set(CONFIG.STORAGE_KEYS.GAME_DATA, gameData);
        EventBus.emit(EVENTS.DATA_SAVED, { type: 'game' });
    }

    /**
     * Handle choice button click
     * @param {Event} e - Click event
     */
    function handleChoiceClick(e) {
        const playerChoice = e.currentTarget.dataset.choice;
        if (!playerChoice) return;

        playRound(playerChoice);
    }

    /**
     * Play a round
     * @param {string} playerChoice - Player's choice
     */
    function playRound(playerChoice) {
        const computerChoice = getComputerChoice();
        const result = determineWinner(playerChoice, computerChoice);

        // Update scores
        if (result === 'win') {
            playerScore++;
        } else if (result === 'lose') {
            computerScore++;
        }
        roundsPlayed++;

        // Create round data
        currentRound = {
            id: Helpers.generateId(),
            playerChoice,
            computerChoice,
            result,
            timestamp: new Date().toISOString()
        };

        // Add to history
        gameHistory.unshift(currentRound);

        // Save and render
        saveGameData();
        render();
        animateResult(result);

        EventBus.emit(EVENTS.GAME_ROUND_PLAYED, currentRound);
    }

    /**
     * Get computer's random choice
     * @returns {string} Computer's choice
     */
    function getComputerChoice() {
        const choices = Object.values(CHOICES);
        const randomIndex = Math.floor(Math.random() * choices.length);
        return choices[randomIndex];
    }

    /**
     * Determine winner of the round
     * @param {string} playerChoice - Player's choice
     * @param {string} computerChoice - Computer's choice
     * @returns {string} Result: 'win', 'lose', or 'draw'
     */
    function determineWinner(playerChoice, computerChoice) {
        if (playerChoice === computerChoice) {
            return 'draw';
        }

        const winConditions = {
            rock: 'scissors',
            paper: 'rock',
            scissors: 'paper'
        };

        return winConditions[playerChoice] === computerChoice ? 'win' : 'lose';
    }

    /**
     * Animate result
     * @param {string} result - Round result
     */
    function animateResult(result) {
        if (!resultMessageEl) return;

        // Add animation class
        resultMessageEl.classList.add('animate');

        // Remove animation class after animation completes
        setTimeout(() => {
            resultMessageEl.classList.remove('animate');
        }, 500);
    }

    /**
     * Handle game reset
     */
    function handleReset() {
        if (!confirm('Are you sure you want to reset the game? This will clear all scores and history.')) {
            return;
        }

        playerScore = 0;
        computerScore = 0;
        roundsPlayed = 0;
        gameHistory = [];
        currentRound = null;

        saveGameData();
        render();

        EventBus.emit(EVENTS.GAME_RESET);
        Helpers.showNotification('Game reset successfully!', 'success');
    }

    /**
     * Get result message
     * @param {string} result - Round result
     * @returns {string} Result message
     */
    function getResultMessage(result) {
        const messages = {
            win: '🎉 You Win!',
            lose: '😔 You Lose!',
            draw: '🤝 It\'s a Draw!'
        };
        return messages[result] || '';
    }

    /**
     * Get result class
     * @param {string} result - Round result
     * @returns {string} CSS class
     */
    function getResultClass(result) {
        return `result-${result}`;
    }

    /**
     * Render game state
     */
    function render() {
        updateScores();
        updateChoices();
        updateHistory();
    }

    /**
     * Update score display
     */
    function updateScores() {
        if (playerScoreEl) {
            playerScoreEl.textContent = playerScore;
        }
        if (computerScoreEl) {
            computerScoreEl.textContent = computerScore;
        }
        if (roundsPlayedEl) {
            roundsPlayedEl.textContent = roundsPlayed;
        }
    }

    /**
     * Update choices display
     */
    function updateChoices() {
        if (!currentRound) {
            // Show initial state
            if (playerChoiceEl) {
                playerChoiceEl.innerHTML = '<span class="choice-placeholder">?</span>';
            }
            if (computerChoiceEl) {
                computerChoiceEl.innerHTML = '<span class="choice-placeholder">?</span>';
            }
            if (resultMessageEl) {
                resultMessageEl.textContent = 'Make your choice!';
                resultMessageEl.className = 'result-message';
            }
            return;
        }

        // Show last round choices
        if (playerChoiceEl) {
            playerChoiceEl.innerHTML = `
                <span class="choice-emoji">${CHOICE_EMOJIS[currentRound.playerChoice]}</span>
                <span class="choice-label">${Helpers.capitalize(currentRound.playerChoice)}</span>
            `;
        }

        if (computerChoiceEl) {
            computerChoiceEl.innerHTML = `
                <span class="choice-emoji">${CHOICE_EMOJIS[currentRound.computerChoice]}</span>
                <span class="choice-label">${Helpers.capitalize(currentRound.computerChoice)}</span>
            `;
        }

        if (resultMessageEl) {
            resultMessageEl.textContent = getResultMessage(currentRound.result);
            resultMessageEl.className = `result-message ${getResultClass(currentRound.result)}`;
        }
    }

    /**
     * Update history display
     */
    function updateHistory() {
        if (!historyContainer) return;

        if (gameHistory.length === 0) {
            historyContainer.innerHTML = '<p class="empty-state">No game history yet</p>';
            return;
        }

        const recentHistory = gameHistory.slice(0, 10); // Show last 10 rounds
        historyContainer.innerHTML = recentHistory.map(round => createHistoryItemHTML(round)).join('');
    }

    /**
     * Create history item HTML
     * @param {Object} round - Round data
     * @returns {string} History item HTML
     */
    function createHistoryItemHTML(round) {
        const time = DateUtils.formatTime(new Date(round.timestamp));
        const resultClass = getResultClass(round.result);
        const resultText = round.result === 'win' ? 'Won' : round.result === 'lose' ? 'Lost' : 'Draw';

        return `
            <div class="history-item ${resultClass}">
                <div class="history-choices">
                    <span class="history-choice">${CHOICE_EMOJIS[round.playerChoice]}</span>
                    <span class="history-vs">vs</span>
                    <span class="history-choice">${CHOICE_EMOJIS[round.computerChoice]}</span>
                </div>
                <div class="history-result">${resultText}</div>
                <div class="history-time">${time}</div>
            </div>
        `;
    }

    /**
     * Get game statistics
     * @returns {Object} Game statistics
     */
    function getStats() {
        const winRate = roundsPlayed > 0 ? ((playerScore / roundsPlayed) * 100).toFixed(1) : 0;
        
        return {
            playerScore,
            computerScore,
            roundsPlayed,
            winRate: parseFloat(winRate),
            draws: roundsPlayed - playerScore - computerScore
        };
    }

    /**
     * Get choice statistics
     * @returns {Object} Choice usage statistics
     */
    function getChoiceStats() {
        const stats = {
            rock: 0,
            paper: 0,
            scissors: 0
        };

        gameHistory.forEach(round => {
            if (stats.hasOwnProperty(round.playerChoice)) {
                stats[round.playerChoice]++;
            }
        });

        return stats;
    }

    // Public API
    return {
        init,
        render,
        getStats,
        getChoiceStats,
        getHistory: () => gameHistory
    };
})();


