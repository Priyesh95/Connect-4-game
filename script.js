/**
 * Connect 4 Game
 * A game where players take turns dropping discs into a grid to connect 4 in a row
 */

// Sound Manager Module
const SoundManager = (function() {
    const elements = {
        discDropSound: document.getElementById('disc-drop-sound'),
        winSound: document.getElementById('win-sound'),
        drawSound: document.getElementById('draw-sound'),
        clickSound: document.getElementById('click-sound'),
        soundToggle: document.getElementById('sound-toggle')
    };
    
    let soundEnabled = true;
    
    function init() {
        // Load sound preference from localStorage if it exists
        const savedSoundPreference = localStorage.getItem('connect4-sound-enabled');
        if (savedSoundPreference !== null) {
            soundEnabled = savedSoundPreference === 'true';
            updateSoundToggleButton();
        }
        
        setupEventListeners();
    }
    
    function setupEventListeners() {
        elements.soundToggle.addEventListener('click', toggleSound);
    }
    
    function toggleSound() {
        soundEnabled = !soundEnabled;
        localStorage.setItem('connect4-sound-enabled', soundEnabled);
        updateSoundToggleButton();
    }
    
    function updateSoundToggleButton() {
        elements.soundToggle.innerHTML = soundEnabled ? '🔊 Sound On' : '🔇 Sound Off';
    }
    
    function playDiscDrop() {
        if (soundEnabled && elements.discDropSound) {
            elements.discDropSound.currentTime = 0;
            elements.discDropSound.play().catch(err => console.error('Error playing disc drop sound:', err));
        }
    }
    
    function playWin() {
        if (soundEnabled && elements.winSound) {
            elements.winSound.currentTime = 0;
            elements.winSound.play().catch(err => console.error('Error playing win sound:', err));
        }
    }
    
    function playDraw() {
        if (soundEnabled && elements.drawSound) {
            elements.drawSound.currentTime = 0;
            elements.drawSound.play().catch(err => console.error('Error playing draw sound:', err));
        }
    }
    
    function playClick() {
        if (soundEnabled && elements.clickSound) {
            elements.clickSound.currentTime = 0;
            elements.clickSound.play().catch(err => console.error('Error playing click sound:', err));
        }
    }
    
    return {
        init,
        playDiscDrop,
        playWin,
        playDraw,
        playClick
    };
})();

// Initialize modules when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    PlayerCustomizer.init();
    SoundManager.init();
    Game.init();
});

// Theme Manager Module
const ThemeManager = {
    init() {
        this.themeToggle = document.getElementById('theme-toggle');
        this.setInitialTheme();
        this.bindEvents();
    },

    setInitialTheme() {
        // Check for saved theme preference or use system preference
        const savedTheme = localStorage.getItem('connect4-theme');
        if (savedTheme) {
            this.setTheme(savedTheme);
            this.themeToggle.checked = savedTheme === 'dark';
        } else {
            // Use system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                this.setTheme('dark');
                this.themeToggle.checked = true;
            }
        }
    },

    bindEvents() {
        this.themeToggle.addEventListener('change', () => {
            const newTheme = this.themeToggle.checked ? 'dark' : 'light';
            this.setTheme(newTheme);
            localStorage.setItem('connect4-theme', newTheme);

            // Add animation effect
            document.body.classList.add('theme-transition');
            setTimeout(() => {
                document.body.classList.remove('theme-transition');
            }, 1000);
        });
    },

    setTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    }
};

// Player Customization Module
const PlayerCustomizer = (function() {
    // Elements
    const elements = {
        modal: document.getElementById('customize-modal'),
        openModalBtn: document.getElementById('customize-players'),
        saveBtn: document.getElementById('save-customization'),
        cancelBtn: document.getElementById('cancel-customization'),
        player1NameInput: document.getElementById('player1-name-input'),
        player2NameInput: document.getElementById('player2-name-input'),
        player2SectionTitle: document.getElementById('player2-section-title'),
        colorOptions: document.querySelectorAll('.color-option')
    };
    
    // State
    const state = {
        player1: {
            name: 'Player 1',
            color: 'red'
        },
        player2: {
            name: 'Player 2',
            color: 'yellow'
        }
    };
    
    function init() {
        loadPlayerSettings();
        setupEventListeners();
        updatePlayerSettings();
    }
    
    function setupEventListeners() {
        // Open modal button
        elements.openModalBtn.addEventListener('click', () => {
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playClick();
            }
            openModal();
        });
        
        // Save button
        elements.saveBtn.addEventListener('click', () => {
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playClick();
            }
            savePlayerSettings();
            closeModal();
        });
        
        // Cancel button
        elements.cancelBtn.addEventListener('click', () => {
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playClick();
            }
            closeModal();
        });
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === elements.modal) {
                closeModal();
            }
        });
        
        // Color selection
        elements.colorOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                handleColorSelection(e);
            });
        });
    }
    
    function openModal() {
        // Update inputs with current values
        elements.player1NameInput.value = state.player1.name;
        elements.player2NameInput.value = state.player2.name;
        
        // Update color selections
        updateColorSelections();
        
        // Update Player 2/AI title based on game mode
        const gameMode = Game.getGameMode();
        if (gameMode === 'ai') {
            elements.player2SectionTitle.textContent = 'AI';
        } else {
            elements.player2SectionTitle.textContent = 'Player 2';
        }
        
        // Show modal
        elements.modal.style.display = 'flex';
    }
    
    function closeModal() {
        elements.modal.style.display = 'none';
    }
    
    function handleColorSelection(e) {
        const colorOption = e.target;
        const color = colorOption.dataset.color;
        const isPlayer1 = colorOption.closest('.customize-section').querySelector('h3').textContent.includes('1');
        
        // Remove selection from other colors in the same group
        const colorOptions = colorOption.parentElement.querySelectorAll('.color-option');
        colorOptions.forEach(option => option.classList.remove('selected'));
        
        // Add selection to this color
        colorOption.classList.add('selected');
        
        // Update state (but don't save yet)
        if (isPlayer1) {
            state.player1.color = color;
        } else {
            state.player2.color = color;
        }
    }
    
    function updateColorSelections() {
        elements.colorOptions.forEach(option => {
            const color = option.dataset.color;
            const isPlayer1Section = option.closest('.customize-section').querySelector('h3').textContent.includes('1');
            
            option.classList.remove('selected');
            
            if (isPlayer1Section && color === state.player1.color) {
                option.classList.add('selected');
            } else if (!isPlayer1Section && color === state.player2.color) {
                option.classList.add('selected');
            }
        });
    }
    
    function savePlayerSettings() {
        // Get values from inputs
        const player1Name = elements.player1NameInput.value.trim() || 'Player 1';
        const player2Name = elements.player2NameInput.value.trim() || 'Player 2';
        
        // Update state
        state.player1.name = player1Name;
        state.player2.name = player2Name;
        
        // Save to local storage
        localStorage.setItem('connect4-player-settings', JSON.stringify(state));
        
        // Update the game
        updatePlayerSettings();
    }
    
    function loadPlayerSettings() {
        const savedSettings = localStorage.getItem('connect4-player-settings');
        if (savedSettings) {
            const parsed = JSON.parse(savedSettings);
            state.player1 = { ...state.player1, ...parsed.player1 };
            state.player2 = { ...state.player2, ...parsed.player2 };
        }
    }
    
    function updatePlayerSettings() {
        const player1NameEl = document.getElementById('player1-name');
        const player2NameEl = document.getElementById('player2-name');
        
        // Update names
        if (player1NameEl) player1NameEl.textContent = state.player1.name;
        if (player2NameEl) player2NameEl.textContent = state.player2.name;
        
        // Update disc colors - find the discs by their position in the player icon sections
        const player1DiscEl = document.querySelector('.player-score:first-child .player-icon .disc');
        const player2DiscEl = document.querySelector('.player-score:last-child .player-icon .disc');
        
        // Update disc colors
        if (player1DiscEl) {
            player1DiscEl.className = `disc ${state.player1.color}`;
        }
        if (player2DiscEl) {
            player2DiscEl.className = `disc ${state.player2.color}`;
        }
        
        // Update next disc indicator if it matches current player color
        const nextDisc = document.getElementById('next-disc');
        if (nextDisc) {
            if (nextDisc.classList.contains(Game.getCurrentPlayer())) {
                nextDisc.className = `next-disc ${Game.getCurrentPlayer()}`;
            }
        }
        
        // Notify game of color changes
        Game.updatePlayerColors(state.player1.color, state.player2.color);
    }
    
    function getPlayerNames() {
        return {
            player1: state.player1.name,
            player2: state.player2.name
        };
    }
    
    return {
        init,
        getPlayerNames
    };
})();

// Game Module
const Game = (function() {
    // Constants
    const ROWS = 6;
    const COLS = 7;
    const EMPTY = 'empty';
    let PLAYER1_COLOR = 'red';
    let PLAYER2_COLOR = 'yellow';
    const GAME_MODES = {
        PLAYER_VS_PLAYER: '2player',
        PLAYER_VS_AI: 'ai'
    };
    
    const AI_DIFFICULTY = {
        EASY: 'easy',
        MEDIUM: 'medium',
        HARD: 'hard'
    };
        
        // State
        let board = [];
        let currentPlayer = PLAYER1_COLOR;
        let gameActive = true;
        let gameMode = GAME_MODES.PLAYER_VS_PLAYER;
        let aiDifficulty = AI_DIFFICULTY.EASY;
        let scores = {
            [PLAYER1_COLOR]: 0,
            [PLAYER2_COLOR]: 0
        };
        let animationInProgress = false;
        
        // DOM Elements
        const elements = {
            board: document.getElementById('board'),
            gameStatus: document.getElementById('game-status'),
            resetGameBtn: document.getElementById('reset-game'),
            resetScoresBtn: document.getElementById('reset-scores'),
            vsPlayerBtn: document.getElementById('vs-player'),
            vsAIBtn: document.getElementById('vs-ai'),
            player1Score: document.getElementById('player1-score'),
            player2Score: document.getElementById('player2-score'),
            player1Name: document.getElementById('player1-name'),
            player2Name: document.getElementById('player2-name'),
            winModal: document.getElementById('win-modal'),
            winnerText: document.getElementById('winner-text'),
            playAgainBtn: document.getElementById('play-again'),
            nextDisc: document.getElementById('next-disc'),
            aiDifficultyContainer: document.getElementById('ai-difficulty'),
            easyAIBtn: document.getElementById('easy-ai'),
            mediumAIBtn: document.getElementById('medium-ai'),
            hardAIBtn: document.getElementById('hard-ai')
        };
        
        /**
         * Initialize the game
         */
        function init() {
            setupEventListeners();
            resetBoard();
            createBoardDOM();
            updateGameStatus();
            updateScoreDisplay();
            
            // Set initial colors from player customizer if available
            if (typeof PlayerCustomizer !== 'undefined') {
                const settings = localStorage.getItem('connect4-player-settings');
                if (settings) {
                    const parsed = JSON.parse(settings);
                    updatePlayerColors(parsed.player1.color, parsed.player2.color);
                }
            }
        }
        
        /**
         * Setup all event listeners
         */
        function setupEventListeners() {
            elements.resetGameBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                resetGame();
            });
            
            elements.resetScoresBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                resetScores();
            });
            
            elements.vsPlayerBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                setGameMode(GAME_MODES.PLAYER_VS_PLAYER);
            });
            
            elements.vsAIBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                setGameMode(GAME_MODES.PLAYER_VS_AI);
            });
            
            // AI difficulty buttons
            elements.easyAIBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                setAIDifficulty(AI_DIFFICULTY.EASY);
            });
            
            elements.mediumAIBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                setAIDifficulty(AI_DIFFICULTY.MEDIUM);
            });
            
            elements.hardAIBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                setAIDifficulty(AI_DIFFICULTY.HARD);
            });
            
            elements.playAgainBtn.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') {
                    SoundManager.playClick();
                }
                elements.winModal.style.display = 'none';
                resetGame();
            });
        }
        
        /**
         * Reset the game board
         */
        function resetBoard() {
            board = Array(COLS).fill().map(() => Array(ROWS).fill(EMPTY));
            currentPlayer = PLAYER1_COLOR;
            gameActive = true;
            updateNextDiscColor();
        }
        
        /**
         * Create the board in the DOM
         */
        function createBoardDOM() {
            elements.board.innerHTML = '';
            
            for (let col = 0; col < COLS; col++) {
                const column = document.createElement('div');
                column.className = 'column';
                column.dataset.col = col;
                column.addEventListener('click', () => handleColumnClick(col));
                
                for (let row = 0; row < ROWS; row++) {
                    const cell = document.createElement('div');
                    // Use the right class for the cell based on board state
                    if (board[col][row] === PLAYER1_COLOR) {
                        cell.className = `cell ${PLAYER1_COLOR}`;
                    } else if (board[col][row] === PLAYER2_COLOR) {
                        cell.className = `cell ${PLAYER2_COLOR}`;
                    } else {
                        cell.className = 'cell empty';
                    }
                    cell.dataset.col = col;
                    cell.dataset.row = row;
                    column.appendChild(cell);
                }
                
                elements.board.appendChild(column);
            }
        }
        
        /**
         * Update the board in the DOM based on the current state
         */
        function updateBoardDOM() {
            for (let col = 0; col < COLS; col++) {
                for (let row = 0; row < ROWS; row++) {
                    const cell = document.querySelector(`.cell[data-col="${col}"][data-row="${row}"]`);
                    // Make sure to use the right class for player discs
                    if (board[col][row] === PLAYER1_COLOR) {
                        cell.className = `cell ${PLAYER1_COLOR}`;
                    } else if (board[col][row] === PLAYER2_COLOR) {
                        cell.className = `cell ${PLAYER2_COLOR}`;
                    } else {
                        cell.className = `cell ${board[col][row]}`;
                    }
                }
            }
        }
        
        /**
         * Handle click on a column
         */
        function handleColumnClick(col) {
            if (!gameActive || animationInProgress) return;
            
            const row = getLowestEmptyRow(col);
            if (row === -1) return; // Column is full
            
            makeMove(col, row, currentPlayer);
        }
        
        /**
         * Animate a disc dropping into position
         */
        function animateDiscDrop(col, row, player, callback) {
            animationInProgress = true;
            
            // Create temporary disc for animation
            const column = document.querySelector(`.column[data-col="${col}"]`);
            const cellRect = document.querySelector(`.cell[data-col="${col}"][data-row="${row}"]`).getBoundingClientRect();
            const columnRect = column.getBoundingClientRect();
            
            // Use the correct player color
            const discColor = player === PLAYER1_COLOR ? PLAYER1_COLOR : PLAYER2_COLOR;
            
            const tempDisc = document.createElement('div');
            tempDisc.className = `cell ${discColor} drop-animation`;
            tempDisc.style.position = 'absolute';
            tempDisc.style.left = '50%';
            tempDisc.style.transform = 'translateX(-50%)';
            tempDisc.style.top = '-50px';
            column.appendChild(tempDisc);
            
            // Calculate distance to fall
            const finalPosition = cellRect.top - columnRect.top;
            const fallDistance = finalPosition + 50; // 50px is the initial offset
            
            // Set animation duration based on drop height
            const duration = 0.1 + (row * 0.05);
            tempDisc.style.transition = `top ${duration}s cubic-bezier(0.70, 0.00, 1.00, 1.00)`;
            
            // Start animation
            setTimeout(() => {
                tempDisc.style.top = finalPosition + 'px';
            }, 10);
            
            // Remove temp disc and update real board when animation completes
            setTimeout(() => {
                column.removeChild(tempDisc);
                board[col][row] = player;
                updateBoardDOM();
                animationInProgress = false;
                
                if (callback) callback();
            }, duration * 1000 + 50);
        }
        
        /**
         * Make a move in the specified column
         */
        function makeMove(col, row, player) {
            // Always ensure we're using the correct color constants
            const actualPlayer = player === PLAYER1_COLOR ? PLAYER1_COLOR : PLAYER2_COLOR;
            
            // Update board state with the correct color
            board[col][row] = actualPlayer;
            
            // Update the visible cell directly for instant feedback
            const cell = document.querySelector(`.cell[data-col="${col}"][data-row="${row}"]`);
            if (cell) {
                // Clear any existing color classes
                cell.classList.remove('red', 'yellow', 'blue', 'green', 'purple', 'orange', 'pink', 'cyan', 'empty');
                // Add the correct color class
                cell.classList.add(actualPlayer);
            }
            
            // Play disc drop sound
            if (typeof SoundManager !== 'undefined') {
                SoundManager.playDiscDrop();
            }
            
            animateDiscDrop(col, row, actualPlayer, () => {
                if (checkWin(col, row, actualPlayer)) {
                    scores[actualPlayer]++;
                    updateScoreDisplay();
                    const winnerName = getPlayerName(actualPlayer);
                    endGame(`${winnerName} Wins!`);
                    
                    // Play win sound
                    if (typeof SoundManager !== 'undefined') {
                        SoundManager.playWin();
                    }
                } else if (checkDraw()) {
                    endGame("It's a Draw!");
                    
                    // Play draw sound
                    if (typeof SoundManager !== 'undefined') {
                        SoundManager.playDraw();
                    }
                } else {
                    currentPlayer = actualPlayer === PLAYER1_COLOR ? PLAYER2_COLOR : PLAYER1_COLOR;
                    updateNextDiscColor();
                    updateGameStatus();
                    
                    // Make AI move if it's AI's turn
                    if (gameMode === GAME_MODES.PLAYER_VS_AI && currentPlayer === PLAYER2_COLOR) {
                        setTimeout(makeAIMove, 700);
                    }
                }
            });
        }
        
        /**
         * Update the next disc indicator
         */
        function updateNextDiscColor() {
            elements.nextDisc.className = `next-disc ${currentPlayer}`;
        }
        
        /**
         * Update player disc colors
         */
        function updatePlayerColors(player1Color, player2Color) {
            // Make sure the board is initialized before updating colors
            if (!board || !Array.isArray(board) || board.length === 0) {
                resetBoard(); // Initialize the board if it doesn't exist
                return; // Return early as the board is now reset with default colors
            }
            
            const oldPlayer1 = PLAYER1_COLOR;
            const oldPlayer2 = PLAYER2_COLOR;
            
            PLAYER1_COLOR = player1Color;
            PLAYER2_COLOR = player2Color;
            
            const tempScores = { ...scores };
            scores = {
                [PLAYER1_COLOR]: tempScores[oldPlayer1] || 0,
                [PLAYER2_COLOR]: tempScores[oldPlayer2] || 0
            };
            
            if (gameActive) {
                currentPlayer = currentPlayer === oldPlayer1 ? PLAYER1_COLOR : PLAYER2_COLOR;
                updateNextDiscColor();
            }
            
            // Update the board with new colors with proper safety checks
            for (let col = 0; col < COLS; col++) {
                if (board[col]) { // Safety check to ensure this column exists
                    for (let row = 0; row < ROWS; row++) {
                        if (board[col][row] === oldPlayer1) {
                            board[col][row] = PLAYER1_COLOR;
                        } else if (board[col][row] === oldPlayer2) {
                            board[col][row] = PLAYER2_COLOR;
                        }
                    }
                }
            }
            
            // Force update the cell classes directly
            const cells = document.querySelectorAll('.cell');
            cells.forEach(cell => {
                const col = parseInt(cell.dataset.col);
                const row = parseInt(cell.dataset.row);
                if (col !== undefined && row !== undefined && board[col] && board[col][row] !== EMPTY) {
                    // Clear all color classes first
                    cell.classList.remove('red', 'yellow', 'blue', 'green', 'purple', 'orange', 'pink', 'cyan', 'empty');
                    // Add the correct color class
                    cell.classList.add(board[col][row]);
                }
            });
            
            // Update other UI elements
            updateBoardDOM();
            updateScoreDisplay();
        }
        
        /**
         * Find the lowest empty row in a column
         */
        function getLowestEmptyRow(col) {
            for (let row = 0; row < ROWS; row++) {
                if (board[col][row] === EMPTY) {
                    return row;
                }
            }
            return -1; // Column is full
        }
        
        /**
         * Check if the last move resulted in a win
         */
        function checkWin(col, row, player) {
            // Check horizontal
            if (checkDirection(col, row, 1, 0, player) === true) {
                return true;
            }
            
            // Check vertical
            if (checkDirection(col, row, 0, 1, player) === true) {
                return true;
            }
            
            // Check diagonal /
            if (checkDirection(col, row, 1, -1, player) === true) {
                return true;
            }
            
            // Check diagonal \
            if (checkDirection(col, row, 1, 1, player) === true) {
                return true;
            }
            
            return false;
        }
        
        /**
         * Check for connected discs in a specific direction
         */
        function checkDirection(col, row, colStep, rowStep, player) {
            const winningCells = [{col, row}];
            
            // Check forward direction
            let count = 1;
            let c = col + colStep;
            let r = row + rowStep;
            
            while (c >= 0 && c < COLS && r >= 0 && r < ROWS && board[c][r] === player) {
                winningCells.push({col: c, row: r});
                count++;
                c += colStep;
                r += rowStep;
            }
            
            // Check backward direction
            c = col - colStep;
            r = row - rowStep;
            
            while (c >= 0 && c < COLS && r >= 0 && r < ROWS && board[c][r] === player) {
                winningCells.push({col: c, row: r});
                count++;
                c -= colStep;
                r -= rowStep;
            }
            
            // If we found 4 or more in a row
            if (count >= 4) {
                setTimeout(() => highlightWinningCells(winningCells), 100);
                return true;
            }
            
            return false;
        }
        
        /**
         * Highlight the winning cells and create celebration effects
         */
        function highlightWinningCells(cells) {
            // Highlight the winning cells with animation
            cells.forEach(({col, row}) => {
                const cell = document.querySelector(`.cell[data-col="${col}"][data-row="${row}"]`);
                if (cell) {
                    cell.classList.add('winning-cell');
                }
            });
            
            // Create confetti effect
            createConfetti();
        }
        
        /**
         * Add celebration effects when a player wins
         */
        function addCelebrationEffects() {
            const confetti = document.createElement('div');
            confetti.className = 'celebration';
            elements.board.appendChild(confetti);
            
            setTimeout(() => {
                elements.board.removeChild(confetti);
            }, 3000);
        }
        
        /**
         * Check if the game is a draw
         */
        function checkDraw() {
            return board.every(column => column.every(cell => cell !== EMPTY));
        }
        
        /**
         * Generate confetti for celebration
         */
        function createConfetti() {
            const confettiContainer = document.getElementById('confetti-container');
            if (!confettiContainer) return;
            
            // Clear any existing confetti
            confettiContainer.innerHTML = '';
            
            // Create confetti pieces with random colors, sizes and animations
            const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffaa00', '#aa00ff'];
            
            for (let i = 0; i < 100; i++) {
                const confetti = document.createElement('div');
                confetti.className = 'confetti-piece';
                
                // Random position
                const left = Math.random() * 100;
                confetti.style.left = `${left}%`;
                
                // Random size
                const size = Math.random() * 10 + 5;
                confetti.style.width = `${size}px`;
                confetti.style.height = `${size}px`;
                
                // Random color
                const color = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.backgroundColor = color;
                
                // Random shape
                const shapes = ['circle', 'square', 'triangle'];
                const shape = shapes[Math.floor(Math.random() * shapes.length)];
                if (shape === 'circle') {
                    confetti.style.borderRadius = '50%';
                } else if (shape === 'triangle') {
                    confetti.style.width = '0';
                    confetti.style.height = '0';
                    confetti.style.borderLeft = `${size/2}px solid transparent`;
                    confetti.style.borderRight = `${size/2}px solid transparent`;
                    confetti.style.borderBottom = `${size}px solid ${color}`;
                    confetti.style.backgroundColor = 'transparent';
                }
                
                // Random animation duration and delay
                const duration = Math.random() * 3 + 2;
                const delay = Math.random() * 2;
                confetti.style.animationDuration = `${duration}s`;
                confetti.style.animationDelay = `${delay}s`;
                
                confettiContainer.appendChild(confetti);
            }
        }
        
        /**
         * End the game with a message and celebration
         */
        function endGame(message) {
            gameActive = false;
            
            // Display winner message
            const winMessage = document.getElementById('win-message');
            if (winMessage) {
                winMessage.textContent = message;
            }
            
            // Create color-themed fireworks based on the winner's color
            const fireworks = document.querySelectorAll('.firework');
            const winnerColor = currentPlayer;
            
            let fireworkColor;
            switch(winnerColor) {
                case 'red': fireworkColor = 'rgba(255,0,0,1)'; break;
                case 'yellow': fireworkColor = 'rgba(255,215,0,1)'; break;
                case 'blue': fireworkColor = 'rgba(49,130,206,1)'; break;
                case 'green': fireworkColor = 'rgba(56,161,105,1)'; break;
                case 'purple': fireworkColor = 'rgba(128,90,213,1)'; break;
                case 'orange': fireworkColor = 'rgba(221,107,32,1)'; break;
                case 'pink': fireworkColor = 'rgba(213,63,140,1)'; break;
                case 'cyan': fireworkColor = 'rgba(11,197,234,1)'; break;
                default: fireworkColor = 'rgba(255,255,255,1)';
            }
            
            fireworks.forEach((firework, index) => {
                const fadeColor = fireworkColor.replace('1)', '0)');
                firework.style.background = `radial-gradient(circle, ${fireworkColor} 0%, ${fadeColor} 70%)`;
            });
            
            // Show the modal with a slight delay for dramatic effect
            setTimeout(() => {
                elements.winModal.style.display = 'flex';
            }, 500);
        }
        
        /**
         * Reset the game
         */
        function resetGame() {
            resetBoard();
            updateBoardDOM();
            updateGameStatus();
        }
        
        /**
         * Reset the scores
         */
        function resetScores() {
            scores[PLAYER1_COLOR] = 0;
            scores[PLAYER2_COLOR] = 0;
            updateScoreDisplay();
        }
        
        /**
         * Set the game mode
         */
        function setGameMode(mode) {
            gameMode = mode;
            
            // Update UI to reflect the current mode
            if (mode === GAME_MODES.PLAYER_VS_PLAYER) {
                elements.vsPlayerBtn.classList.add('active');
                elements.vsAIBtn.classList.remove('active');
                elements.player2Name.textContent = 'Player 2';
                elements.aiDifficultyContainer.style.display = 'none';
            } else {
                elements.vsPlayerBtn.classList.remove('active');
                elements.vsAIBtn.classList.add('active');
                elements.player2Name.textContent = 'AI';
                elements.aiDifficultyContainer.style.display = 'flex';
            }
            
            resetGame();
        }
        
        /**
         * Set the AI difficulty level
         */
        function setAIDifficulty(difficulty) {
            aiDifficulty = difficulty;
            
            // Update UI to reflect the current difficulty
            elements.easyAIBtn.classList.remove('active');
            elements.mediumAIBtn.classList.remove('active');
            elements.hardAIBtn.classList.remove('active');
            
            switch(difficulty) {
                case AI_DIFFICULTY.EASY:
                    elements.easyAIBtn.classList.add('active');
                    break;
                case AI_DIFFICULTY.MEDIUM:
                    elements.mediumAIBtn.classList.add('active');
                    break;
                case AI_DIFFICULTY.HARD:
                    elements.hardAIBtn.classList.add('active');
                    break;
            }
        }
        
        /**
         * Update the game status display
         */
        function updateGameStatus() {
            elements.gameStatus.textContent = `${getPlayerName(currentPlayer)}'s turn`;
        }
        
        /**
         * Get the name of a player based on their color
         */
        function getPlayerName(player) {
            if (typeof PlayerCustomizer !== 'undefined') {
                const names = PlayerCustomizer.getPlayerNames();
                if (player === PLAYER1_COLOR) return names.player1;
                return gameMode === GAME_MODES.PLAYER_VS_AI ? 'AI' : names.player2;
            } else {
                if (player === PLAYER1_COLOR) return 'Player 1';
                return gameMode === GAME_MODES.PLAYER_VS_AI ? 'AI' : 'Player 2';
            }
        }
        
        /**
         * Update the score display
         */
        function updateScoreDisplay() {
            elements.player1Score.textContent = scores[PLAYER1_COLOR];
            elements.player2Score.textContent = scores[PLAYER2_COLOR];
        }
        
        /**
         * AI Module - Handles AI opponent logic
         */
        const AI = (function() {
            /**
             * Make the AI's move
             */
            function makeMove() {
                if (!gameActive) return;
                
                const move = findBestMove();
                const row = getLowestEmptyRow(move);
                
                if (row !== -1) {
                    Game.makeMove(move, row, PLAYER2_COLOR);
                }
            }
            
            /**
             * Find the best move for the AI based on current difficulty
             */
            function findBestMove() {
                switch (aiDifficulty) {
                    case AI_DIFFICULTY.EASY:
                        return findEasyMove();
                    case AI_DIFFICULTY.MEDIUM:
                        return findMediumMove();
                    case AI_DIFFICULTY.HARD:
                        return findHardMove();
                    default:
                        return findEasyMove();
                }
            }
            
            /**
             * Find a move for easy difficulty (mostly random with some strategy)
             */
            function findEasyMove() {
                // 20% chance to make a smart move
                if (Math.random() < 0.2) {
                    // Check if AI can win in next move
                    const winningMove = findWinningMove(PLAYER2_COLOR);
                    if (winningMove !== -1) return winningMove;
                }
                
                // 80% chance for random move or if no winning move found
                return findRandomValidMove();
            }
            
            /**
             * Find a move for medium difficulty (balanced strategy)
             */
            function findMediumMove() {
                // Always win if possible
                const winningMove = findWinningMove(PLAYER2_COLOR);
                if (winningMove !== -1) return winningMove;
                
                // 70% chance to block player's win
                if (Math.random() < 0.7) {
                    const blockingMove = findWinningMove(PLAYER1_COLOR);
                    if (blockingMove !== -1) return blockingMove;
                }
                
                // 50% chance to make a strategic move
                if (Math.random() < 0.5) {
                    // Prefer center column
                    const centerCol = 3;
                    if (getLowestEmptyRow(centerCol) !== -1) {
                        return centerCol;
                    }
                    
                    // Or try to create a threat
                    const threatMove = findThreatMove();
                    if (threatMove !== -1) return threatMove;
                }
                
                // Otherwise choose randomly
                return findRandomValidMove();
            }
            
            /**
             * Find a move for hard difficulty (optimal strategy)
             */
            function findHardMove() {
                // Strategy priority:
                // 1. Win if possible
                // 2. Block opponent's win
                // 3. Create threats
                // 4. Prefer center column
                // 5. Choose strategically or randomly
                
                // Check if AI can win in next move
                const winningMove = findWinningMove(PLAYER2_COLOR);
                if (winningMove !== -1) return winningMove;
                
                // Block player's winning move
                const blockingMove = findWinningMove(PLAYER1_COLOR);
                if (blockingMove !== -1) return blockingMove;
                
                // Create threats (look for future opportunities)
                const threatMove = findThreatMove();
                if (threatMove !== -1) return threatMove;
                
                // Prefer center column
                const centerCol = 3;
                if (getLowestEmptyRow(centerCol) !== -1) {
                    return centerCol;
                }
                
                // Next prefer columns 2 and 4 (adjacent to center)
                const strategicColumns = [2, 4];
                for (const col of strategicColumns) {
                    if (getLowestEmptyRow(col) !== -1) {
                        return col;
                    }
                }
                
                // Choose a random valid column as last resort
                return findRandomValidMove();
            }
            
            /**
             * Find a move that would result in a win for the specified player
             */
            function findWinningMove(player) {
                for (let col = 0; col < COLS; col++) {
                    const row = getLowestEmptyRow(col);
                    if (row === -1) continue;
                    
                    // Try the move
                    board[col][row] = player;
                    const isWinning = checkWin(col, row, player);
                    board[col][row] = EMPTY; // Undo the move
                    
                    if (isWinning) return col;
                }
                
                return -1; // No winning move found
            }
            
            /**
             * Find a move that creates a threat (two possible ways to win)
             */
            function findThreatMove() {
                // Check each column to find potential threats
                for (let col = 0; col < COLS; col++) {
                    const row = getLowestEmptyRow(col);
                    if (row === -1) continue; // Skip full columns
                    
                    // Try the move
                    board[col][row] = PLAYER2_COLOR;
                    
                    // Count potential winning moves after this move
                    let threatCount = 0;
                    for (let threatCol = 0; threatCol < COLS; threatCol++) {
                        const threatRow = getLowestEmptyRow(threatCol);
                        if (threatRow === -1) continue;
                        
                        // Try the next move
                        board[threatCol][threatRow] = PLAYER2_COLOR;
                        if (checkWin(threatCol, threatRow, PLAYER2_COLOR)) {
                            threatCount++;
                        }
                        // Undo the threat test move
                        board[threatCol][threatRow] = EMPTY;
                    }
                    
                    // Undo the original move
                    board[col][row] = EMPTY;
                    
                    // If this creates multiple threats, it's a good move
                    if (threatCount >= 2) {
                        return col;
                    }
                }
                
                // If no multi-threat move found, prefer center and adjacent columns
                for (let col = 2; col <= 4; col++) {
                    const row = getLowestEmptyRow(col);
                    if (row !== -1 && row < ROWS - 1) {
                        return col;
                    }
                }
                
                return -1;
            }
            
            /**
             * Find a random valid move
             */
            function findRandomValidMove() {
                const validMoves = [];
                for (let col = 0; col < COLS; col++) {
                    if (getLowestEmptyRow(col) !== -1) {
                        validMoves.push(col);
                    }
                }
                
                return validMoves[Math.floor(Math.random() * validMoves.length)];
            }
            
            return {
                makeMove
            };
        })();
        
        /**
         * Make an AI move
         */
        function makeAIMove() {
            AI.makeMove();
        }
        
        // Public API
        function getGameMode() {
            return gameMode;
        }
        
        function getCurrentPlayer() {
            return currentPlayer;
        }
        
        return {
            init,
            makeMove,
            updatePlayerColors,
            getGameMode,
            getCurrentPlayer
        };
    })();
    
// Add CSS for animation
const style = document.createElement('style');
style.textContent = `
    .drop-animation {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        z-index: 100;
    }
    
    .celebration {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 10;
        background: radial-gradient(circle, transparent 30%, rgba(255, 255, 255, 0.7) 70%);
        opacity: 0;
        animation: celebrate 1.5s ease-out;
    }
    
    @keyframes celebrate {
        0% { opacity: 0; transform: scale(0.8); }
        50% { opacity: 0.7; transform: scale(1.1); }
        100% { opacity: 0; transform: scale(1.2); }
    }
`;
document.head.appendChild(style);
