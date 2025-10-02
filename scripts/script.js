//DOM Elements
const gameBoard = document.getElementById('gameBoard');
const statusText = document.getElementById('status-text');
const playerScore = document.getElementById('playerScore');
const computerScore = document.getElementById('computerScore');
const drawScore = document.getElementById('drawScore');
const resetBtn = document.getElementById('resetBtn');
const newGameBtn = document.getElementById('newGameBtn');

// Score and Modal Elements
const bestScoreElement = document.getElementById('bestScore'); 
const gameOverModal = document.getElementById('gameOverModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const modalNewGameBtn = document.getElementById('modalNewGameBtn');

// Audio Elements for distinct sounds
const playerClickSound = document.getElementById('playerClickSound');
const computerClickSound = document.getElementById('computerClickSound');
const winSound = document.getElementById('winSound');
const lossDrawSound = document.getElementById('lossDrawSound');

// Game Constants
const FINAL_WIN_SCORE = 21;
const SCORE_STORAGE_KEY = 'tictactoeScores';
const BEST_SCORE_KEY = 'tictactoeBestScore';

//Game State variable
let board = []; 
let currentPlayer = 'X'
let gameActive = true; 
let scores = {
    player: 0,
    computer: 0,
    draws: 0
}
let currentBestScore = 0; 


/**
 * Loads scores from local storage and updates the display.
 */
function loadScores() {
    // Load Round Scores
    const storedScores = localStorage.getItem(SCORE_STORAGE_KEY);
    if (storedScores) {
        scores = JSON.parse(storedScores);
        playerScore.textContent = scores.player;
        computerScore.textContent = scores.computer;
        drawScore.textContent = scores.draws;
    }

    // Load Best Match Score
    const storedBestScore = localStorage.getItem(BEST_SCORE_KEY);
    // Use stored value, or default to 0 if it's null/undefined/invalid
    currentBestScore = parseInt(storedBestScore) || 0; 
    bestScoreElement.textContent = currentBestScore;
}

/**
 * Saves the current round scores to local storage.
 */
function saveScores() {
    localStorage.setItem(SCORE_STORAGE_KEY, JSON.stringify(scores));
}

/**
 * Checks if the player's score is a new match best score and saves it.
 */
function updateBestScore(finalPlayerScore) {
    // Comparison is safe because currentBestScore is guaranteed to be a number (0 or loaded value)
    if (finalPlayerScore > currentBestScore) {
        currentBestScore = finalPlayerScore;
        // Store as a string
        localStorage.setItem(BEST_SCORE_KEY, currentBestScore.toString());
        bestScoreElement.textContent = currentBestScore;
    }
}

/**
 * Helper function to play sound
 */
function playSound(audioElement) {
    if (audioElement) {
        // Stop and rewind before playing to allow rapid playback
        audioElement.pause();
        audioElement.currentTime = 0;
        audioElement.play().catch(e => console.error("Audio play failed:", e));
    }
}

function initializeGame() {
    board = [
        ['', '', ''],
        ['', '', ''],
        ['', '', '']
    ];

    currentPlayer = 'X';
    gameActive = true;
    statusText.textContent = 'Your Turn';

    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('winner');
    });

    createBoard();
}

/**
 * create the visual game board
 */
function createBoard() {
    gameBoard.innerHTML = '';

    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            const cell = document.createElement('button');
            cell.classList.add('cell');
            cell.dataset.row = row; 
            cell.dataset.col = col; 

            cell.addEventListener('click', () =>
                handleCellClick(row, col, cell));

            gameBoard.appendChild(cell);
        }
    }
}

function handleCellClick(row, col, cell) {
    if (board[row][col] !== '' || !gameActive || currentPlayer !== 'X') {
        return;
    }
    
    // Play the PLAYER click sound
    playSound(playerClickSound);

    makeMove(row, col, cell, 'X');

    if (checkEndGame()) {
        return;
    }

    currentPlayer = 'O';
    statusText.textContent = 'Computer thinking...';

    setTimeout(() => {
        if (gameActive) {
            computerMove();
        }
    }, 1000);
}

function makeMove(row, col, cellElement, player) {
    board[row][col] = player; 
    cellElement.textContent = player; 
    cellElement.classList.add(player.toLowerCase()); 
    cellElement.classList.add('animate');
    cellElement.disabled = true;
}

// --- Simplified AI Logic ---
function computerMove() {
    if (!gameActive) {
        return;
    }

    let move = 
        findWinningMove('O') ||
        findWinningMove('X') ||
        getCenterMove() ||
        getRandomMove();

    if (move) {
        const cellElement = document.querySelector
            (`[data-row="${move.row}"][data-col="${move.col}"]`);
            
        makeMove(move.row, move.col, cellElement, 'O');

        // Play the COMPUTER click sound
        playSound(computerClickSound); 

        if (checkEndGame()) {
            return;
        }

        currentPlayer = 'X';
        statusText.textContent = 'Your turn';
    }
}

function findWinningMove(player) {
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (board[row][col] === '') {
                board[row][col] = player;

                if (checkWinner()) {
                    board[row][col] = ''; 
                    return { row, col };
                }

                board[row][col] = ''; 
            }
        }
    }
    return null;
}

function getCenterMove() {
    if (board[1][1] === '') {
        return { row: 1, col: 1 };
    }

    return null;
}

function getRandomMove() {
    const availableMoves = [];

    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (board[row][col] === '') {
                availableMoves.push({ row, col });
            }
        }
    }

    if (availableMoves.length > 0) {
        const randomIndex =
            Math.floor(Math.random() * availableMoves.length);
        return availableMoves[randomIndex];
    }
    
    return null;
}
// --- End Simplified AI Logic ---


function checkWinner() {
    // Check rows
    for (let row = 0; row < 3; row++) {
        if (board[row][0] && board[row][0] === board[row][1] && board[row][1] === board[row][2])
            return board[row][0];
    }

    // Check columns
    for (let col = 0; col < 3; col++) {
        if (board[0][col] && board[0][col] === board[1][col] && board[1][col] === board[2][col])
            return board[0][col];
    }

    // Check diagonals
    if (board[0][0] && board[0][0] === board[1][1] && board[1][1] === board[2][2]) {
        return board[0][0];
    }
    if (board[0][2] && board[0][2] === board[1][1] && board[1][1] === board[2][0]) {
        return board[0][2];
    }

    return null;
}

/**
 * Checks for single-round win or draw, updates scores, and handles match-win condition.
 */
function checkEndGame() {
    const winner = checkWinner();

    if (winner) {
        gameActive = false;
        highlightWinningCells();

        let message = '';
        if (winner === 'X') {
            message = 'You win the round!'
            scores.player++;
            playerScore.textContent = scores.player;
            playSound(winSound); 
        } else {
            message = 'Computer wins the round!'
            scores.computer++;
            computerScore.textContent = scores.computer;
            playSound(lossDrawSound); 
        }
        
        statusText.textContent = message;
        saveScores();

        // Check for MATCH WIN
        if (scores.player >= FINAL_WIN_SCORE || scores.computer >= FINAL_WIN_SCORE) {
            handleMatchWin(winner);
        } else {
            // AUTORESET for next round
            setTimeout(resetGame, 2000); 
        }
        return true;
    }
    
    // Check for draw
    if (isGameBoardFull()) {
        gameActive = false;
        statusText.textContent = "It's a Draw!";
        scores.draws++;
        drawScore.textContent = scores.draws;
        
        playSound(lossDrawSound); 

        saveScores();

        // AUTORESET for next round
        setTimeout(resetGame, 2000);
        return true;
    }

    return false;
}

/**
 * Handles the end of the entire match using the modal
 */
function handleMatchWin(roundWinner) {
    let finalTitle = '';
    let finalMessage = '';
    
    updateBestScore(scores.player);

    if (roundWinner === 'X') {
        finalTitle = 'MATCH WINNER!';
        playSound(winSound);
        finalMessage = 
            `You claimed victory by being the first to reach ${FINAL_WIN_SCORE} points!
            \nFinal Score: You ${scores.player} - Computer ${scores.computer}`;
    } else {
        finalTitle = 'MATCH LOST';
        playSound(lossDrawSound);
        finalMessage = 
            `The Computer was the first to reach ${FINAL_WIN_SCORE} points.
            \nFinal Score: You ${scores.player} - Computer ${scores.computer}`;
    }
    
    // Set content and show the modal
    modalTitle.textContent = finalTitle;
    modalMessage.textContent = finalMessage;
    gameBoard.style.opacity = '0';
    setTimeout(() => {
        gameOverModal.classList.add('is-visible');
    }, 1000);
}

// Function called by the modal button
function hideModalAndStartNewGame() {
    gameOverModal.classList.remove('is-visible');
    startNewGame();
}


function resetGame() {
    gameBoard.style.opacity = '0.5' 

    setTimeout(() => {
        initializeGame();
        gameBoard.style.opacity = '1';
    }, 500);
}

function startNewGame() {
    // Reset ALL scores for a new match
    scores = {
        player: 0,
        computer: 0,
        draws: 0
    };
    
    playerScore.textContent = scores.player;
    computerScore.textContent = scores.computer;
    drawScore.textContent = scores.draws;
    saveScores(); 
    
    resetGame();
}

function isGameBoardFull() {
    return board.every(row => row.every(cell => cell !== ''));
}

function highlightWinningCells() {
    const cells = Array.from(gameBoard.children);
    
    const winningLines = [
        // Rows
        [{r: 0, c: 0}, {r: 0, c: 1}, {r: 0, c: 2}],
        [{r: 1, c: 0}, {r: 1, c: 1}, {r: 1, c: 2}],
        [{r: 2, c: 0}, {r: 2, c: 1}, {r: 2, c: 2}],
        // Columns
        [{r: 0, c: 0}, {r: 1, c: 0}, {r: 2, c: 0}],
        [{r: 0, c: 1}, {r: 1, c: 1}, {r: 2, c: 1}],
        [{r: 0, c: 2}, {r: 1, c: 2}, {r: 2, c: 2}],
        // Diagonals
        [{r: 0, c: 0}, {r: 1, c: 1}, {r: 2, c: 2}],
        [{r: 0, c: 2}, {r: 1, c: 1}, {r: 2, c: 0}],
    ];

    for (const line of winningLines) {
        const [a, b, c] = line;
        const valA = board[a.r][a.c];
        
        if (valA && valA === board[b.r][b.c] && valA === board[c.r][c.c]) {
            for (const {r, c} of line) {
                const cell = cells.find(
                    (cell) => 
                        parseInt(cell.dataset.row) === r && 
                        parseInt(cell.dataset.col) === c
                );
                if (cell) {
                    cell.classList.add('winner');
                }
            }
            return;
        }
    }
}

document.addEventListener('DOMContentLoaded', function () {
    loadScores();
    initializeGame();
    resetBtn.addEventListener('click', resetGame);
    newGameBtn.addEventListener('click', startNewGame);
    modalNewGameBtn.addEventListener('click', hideModalAndStartNewGame);
});