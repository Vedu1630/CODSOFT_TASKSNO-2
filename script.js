document.addEventListener('DOMContentLoaded', () => {
    const cells = document.querySelectorAll('.cell');
    const statusDisplay = document.getElementById('status-display');
    const restartBtn = document.getElementById('restart-btn');

    const HUMAN_PLAYER = 'X';
    const AI_PLAYER = 'O';

    let board = ['', '', '', '', '', '', '', '', ''];
    let gameActive = true;
    
    // Win conditions (indices)
    const winConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    // Initialize the game
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    restartBtn.addEventListener('click', restartGame);

    function handleCellClick(e) {
        const cell = e.target;
        const index = parseInt(cell.getAttribute('data-index'));

        // If cell is not empty or game is not active, do nothing
        if (board[index] !== '' || !gameActive) {
            return;
        }

        // Human turn
        makeMove(index, HUMAN_PLAYER);

        // Check if game is over after human move
        if (checkWin(board, HUMAN_PLAYER)) {
            endGame(HUMAN_PLAYER);
            return;
        } else if (checkDraw(board)) {
            endGame('draw');
            return;
        }

        // AI Turn
        statusDisplay.innerText = "AI is thinking...";
        gameActive = false; // Disable clicks during AI thinking

        // Small timeout for better UX, making it feel like it's "thinking"
        setTimeout(() => {
            const bestMove = minimax(board, AI_PLAYER, -Infinity, Infinity, 0).index;
            makeMove(bestMove, AI_PLAYER);

            if (checkWin(board, AI_PLAYER)) {
                endGame(AI_PLAYER);
            } else if (checkDraw(board)) {
                endGame('draw');
            } else {
                statusDisplay.innerText = "Your turn (X)";
                statusDisplay.style.color = "var(--text-primary)";
                gameActive = true;
            }
        }, 300);
    }

    function makeMove(index, player) {
        board[index] = player;
        const cell = document.querySelector(`[data-index="${index}"]`);
        cell.innerText = player;
        cell.classList.add(player.toLowerCase());
        cell.classList.add('taken');
    }

    function checkWin(currentBoard, player) {
        return winConditions.some(condition => {
            return condition.every(index => currentBoard[index] === player);
        });
    }

    function checkDraw(currentBoard) {
        return currentBoard.every(cell => cell !== '');
    }

    function getEmptyCells(currentBoard) {
        return currentBoard.map((val, index) => val === '' ? index : null).filter(val => val !== null);
    }

    // Minimax Algorithm with Alpha-Beta Pruning
    function minimax(newBoard, player, alpha, beta, depth) {
        const availSpots = getEmptyCells(newBoard);

        // Terminal states evaluation
        if (checkWin(newBoard, HUMAN_PLAYER)) {
            return { score: -10 + depth }; // Prefer to win/lose sooner
        } else if (checkWin(newBoard, AI_PLAYER)) {
            return { score: 10 - depth }; 
        } else if (availSpots.length === 0) {
            return { score: 0 };
        }

        let moves = [];

        for (let i = 0; i < availSpots.length; i++) {
            let move = {};
            move.index = availSpots[i];
            
            // Try the move
            newBoard[availSpots[i]] = player;

            if (player === AI_PLAYER) {
                let result = minimax(newBoard, HUMAN_PLAYER, alpha, beta, depth + 1);
                move.score = result.score;
                alpha = Math.max(alpha, move.score);
            } else {
                let result = minimax(newBoard, AI_PLAYER, alpha, beta, depth + 1);
                move.score = result.score;
                beta = Math.min(beta, move.score);
            }

            // Undo the move
            newBoard[availSpots[i]] = '';
            moves.push(move);

            // Alpha-Beta Pruning
            if (beta <= alpha) {
                break;
            }
        }

        // Find the best move
        let bestMove;
        if (player === AI_PLAYER) {
            let bestScore = -Infinity;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score > bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score < bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        }

        return moves[bestMove];
    }

    function endGame(winner) {
        gameActive = false;
        if (winner === 'draw') {
            statusDisplay.innerText = "It's a Draw!";
            statusDisplay.style.color = "var(--text-secondary)";
        } else {
            statusDisplay.innerText = winner === HUMAN_PLAYER ? "You Win!" : "AI Wins!";
            statusDisplay.style.color = winner === HUMAN_PLAYER ? "var(--color-x)" : "var(--color-o)";
            
            // Highlight winning cells
            const winningCondition = winConditions.find(condition => {
                return condition.every(index => board[index] === winner);
            });

            if (winningCondition) {
                winningCondition.forEach(index => {
                    document.querySelector(`[data-index="${index}"]`).classList.add('win');
                });
            }
        }
    }

    function restartGame() {
        board = ['', '', '', '', '', '', '', '', ''];
        gameActive = true;
        statusDisplay.innerText = "Your turn (X)";
        statusDisplay.style.color = "var(--text-primary)";
        
        cells.forEach(cell => {
            cell.innerText = '';
            cell.classList.remove('x', 'o', 'taken', 'win');
        });
    }
});
