//DOM Elements
const gameBoard = document.getElementById('gameBoard');
const statusText = document.getElementById('status-text');
const playerScore = document.getElementById('playerScore');
const computerScore = document.getElementById('computerScore');
const drawScore = document.getElementById('drawScore');
const resetBtn = document.getElementById('resetBtn');

//Game State variable
let board = []; //2D array to represent game board
let currentPlayer = 'X' //Track current player (X-human O-computer)
let gameActive = true; //track if game is sill active
let scores = {
    player: 0,
    computer: 0,
    draws: 0
}

function initializeGame() {
    board = [
        ['', '', ''],
        ['', '', ''],
        ['', '', '']
    ];

    currentPlayer = 'X' //human always start
    gameActive = true;
    statusText.textContent = 'Your Turn';

    createBoard();
}

/**
 * create the visual game board
 */
function createBoard() {
    gameBoard.innerHTML = '';

    //create 3x3 grid 9 cells
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            const cell = document.createElement('button');
            cell.classList.add('cell');
            cell.dataset.row = row; //store row position
            cell.dataset.col = col; //store column position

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

    makeMove(row, col, cell, 'X');

    // check if game ended after human move
    if (checkEndGame()) {
        return;
    }

    //switch to computer turn
    currentPlayer = 'O';
    statusText.textContent = 'Computer thinking...';

    setTimeout(() => {
        if (gameActive) {
            computerMove();
        }
    }, 1000);
}

function makeMove(row, col, cellElement, player) {
    board[row][col] = player; //update board array
    cellElement.textContent = player; //add visual display
    // The class will be 'x' for player and 'o' for computer, allowing CSS to set colors
    cellElement.classList.add(player.toLowerCase()); 
    cellElement.classList.add('animate');
    cellElement.disabled = true;
}

function computerMove() {
    if (!gameActive) {
        return;
    }

    /**
     * 1- try to win
     * 2. try to block player winning
     * 3. take center if available
     * 4. take random available post
     */

    let move = findWinningMove('O') ||
        findWinningMove('X') ||
        getCenterMove() ||
        getRandomMove();

    if (move) {
        // Query for the specific cell element
        const cellElement = document.querySelector
            (`[data-row="${move.row}"][data-col="${move.col}"]`);
        makeMove(move.row, move.col, cellElement, 'O');

        if (checkEndGame()) {
            return;
        }

        currentPlayer = 'X';
        statusText.textContent = 'Your turn';
    }
}

// NOTE: I've corrected a logical error in your original findWinningMove function.
// The 'return null' was inside the inner loop, causing it to only check the first row.
function findWinningMove(player) {
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (board[row][col] === '') {
                //tempratily place the player symbol
                board[row][col] = player;

                if (checkWinner()) {
                    board[row][col] = ''; // Reset the board state
                    return { row, col };
                }

                board[row][col] = ''; // Reset the board state
            }
        }
    }
    return null; // Return null only after checking all cells
}


//to take the center position
function getCenterMove() {
    if (board[1][1] === '') {
        return { row: 1, col: 1 };
    }

    return null;
}

function getRandomMove() {
    const availableMoves = [];

    //find all empty cells
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (board[row][col] === '') {
                availableMoves.push({ row, col });
            }
        }
    }

    // NOTE: I moved the draw check logic outside the loops
    if (availableMoves.length > 0) {
        const randomIndex =
            Math.floor(Math.random() * availableMoves.length);
        return availableMoves[randomIndex];
    }
    
    return null;
}

function checkWinner() {
    //The logic here is sound and is kept as-is.
    //check rows
    for (let row = 0; row < 3; row++) {
        if (board[row][0] !== '' &&
            board[row][0] === board[row][1] &&
            board[row][1] === board[row][2]
        )
            return board[row][0];
    }

    //check columns
    for (let col = 0; col < 3; col++) {
        if (board[0][col] !== '' &&
            board[0][col] === board[1][col] &&
            board[1][col] === board[2][col]
        )
            return board[0][col];
    }

    //check diagonal 
    if (board[0][0] !== '' &&
        board[0][0] === board[1][1] &&
        board[1][1] === board[2][2]) {
        return board[0][0];
    }
    if (board[0][2] !== '' &&
        board[0][2] === board[1][1] &&
        board[1][1] === board[2][0]) {
        return board[0][2];
    }

    return null;//no winner found
}

function checkEndGame() {
    const winner = checkWinner();

    if (winner) {
        gameActive = false;
        highlightWinningCells();

        if (winner === 'X') {
            statusText.textContent = 'You win! 🥇'
            scores.player++;
            playerScore.textContent = scores.player;
        } else {
            statusText.textContent = 'Computer win! 💻'
            scores.computer++;
            computerScore.textContent = scores.computer;
        }
        
        // AUTORESET: Wait 2 seconds and reset the game
        setTimeout(resetGame, 2000); 
        return true;
    }
    
    //check for draw , board is full
    if (isGameBoardFull()) {
        gameActive = false;
        statusText.textContent = "It's a Draw! 🤝";
        scores.draws++;
        drawScore.textContent = scores.draws;

        // AUTORESET: Wait 2 seconds and reset the game
        setTimeout(resetGame, 2000);
        return true;
    }

    return false;
}

function resetGame() {
    // Optional: Hide/fade the board during reset for a clean transition
    gameBoard.style.opacity = '0.5' 

    setTimeout(() => {
        initializeGame();
        gameBoard.style.opacity = '1';
    }, 500);
}

// NEW FUNCTION: Starts a new game and resets scores
function startNewGame() {
    scores = {
        player: 0,
        computer: 0,
        draws: 0
    };
    playerScore.textContent = scores.player;
    computerScore.textContent = scores.computer;
    drawScore.textContent = scores.draws;
    resetGame();
}

function isGameBoardFull() {
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (board[row][col] === '') { return false }
        }
    }
    return true;
}

//Highlight the winning cells with animation
function highlightWinningCells() {
    // Get all cells
    const cells = Array.from(gameBoard.children);
    
    // Simplified logic for finding the winning line coordinates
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
        const valB = board[b.r][b.c];
        const valC = board[c.r][c.c];

        if (valA && valA === valB && valA === valC) {
            // Found a winning line, highlight the cells
            for (const {r, c} of line) {
                // Find the cell element using its data attributes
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
    initializeGame();
    // Use the existing reset button to manually trigger a reset
    resetBtn.addEventListener('click', resetGame);

    // Use the existing new game button to manually trigger a new game
    newGameBtn.addEventListener('click', startNewGame); 
});