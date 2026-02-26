const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const ticTacToeDiv = document.getElementById('ticTacToe');
const instructions = document.getElementById('instructions');

let gameMode = null;

// MENU FUNCTION
function launchGame(mode) {
  gameMode = mode;
  canvas.style.display = 'none';
  ticTacToeDiv.style.display = 'none';
  
  if (mode === 'snake') {
    instructions.textContent = '🐍 Use arrow keys to move the snake.';
    canvas.style.display = 'block';
    startSnake();
  } else if (mode === 'tictactoe') {
    instructions.textContent = '❌⭕ Click a cell to place X or O.';
    ticTacToeDiv.style.display = 'grid';
    startTicTacToe();
  }
}

/* ---------- SNAKE GAME ---------- */
let box = 20, snake, direction, food, score, snakeInterval;

function startSnake() {
  clearInterval(snakeInterval);
  snake = [{ x: 8 * box, y: 8 * box }];
  direction = 'RIGHT';
  food = { x: Math.floor(Math.random() * 20) * box, y: Math.floor(Math.random() * 20) * box };
  score = 0;

  document.addEventListener('keydown', changeDirection);
  snakeInterval = setInterval(drawSnake, 150);
}

function changeDirection(event) {
  const key = event.key;
  // Prevent page scrolling with arrow keys
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
    event.preventDefault();
  }
  if (key === 'ArrowUp' && direction !== 'DOWN') direction = 'UP';
  if (key === 'ArrowDown' && direction !== 'UP') direction = 'DOWN';
  if (key === 'ArrowLeft' && direction !== 'RIGHT') direction = 'LEFT';
  if (key === 'ArrowRight' && direction !== 'LEFT') direction = 'RIGHT';
}

function drawSnake() {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw snake
  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? '#4f46e5' : '#818cf8';
    ctx.fillRect(snake[i].x, snake[i].y, box - 2, box - 2);
    // Add slight rounding to snake segments
    ctx.fillStyle = i === 0 ? '#4f46e5' : '#818cf8';
    ctx.beginPath();
    ctx.roundRect(snake[i].x, snake[i].y, box - 2, box - 2, 4);
    ctx.fill();
  }

  // Draw food
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(food.x + box/2, food.y + box/2, box/2 - 2, 0, Math.PI * 2);
  ctx.fill();

  let snakeX = snake[0].x;
  let snakeY = snake[0].y;

  if (direction === 'LEFT') snakeX -= box;
  if (direction === 'RIGHT') snakeX += box;
  if (direction === 'UP') snakeY -= box;
  if (direction === 'DOWN') snakeY += box;

  // Check food collision
  if (snakeX === food.x && snakeY === food.y) {
    score++;
    food = { x: Math.floor(Math.random() * 20) * box, y: Math.floor(Math.random() * 20) * box };
  } else {
    snake.pop();
  }

  let newHead = { x: snakeX, y: snakeY };

  // Game over conditions
  if (snakeX < 0 || snakeX >= canvas.width || snakeY < 0 || snakeY >= canvas.height || collision(newHead, snake)) {
    clearInterval(snakeInterval);
    alert(`Game Over! Your score: ${score}`);
    // Remove event listener to avoid duplicates
    document.removeEventListener('keydown', changeDirection);
  }

  snake.unshift(newHead);
}

// Helper for rounded rectangles
CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  this.moveTo(x + r, y);
  this.lineTo(x + w - r, y);
  this.quadraticCurveTo(x + w, y, x + w, y + r);
  this.lineTo(x + w, y + h - r);
  this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  this.lineTo(x + r, y + h);
  this.quadraticCurveTo(x, y + h, x, y + h - r);
  this.lineTo(x, y + r);
  this.quadraticCurveTo(x, y, x + r, y);
  this.closePath();
  return this;
};

function collision(head, array) {
  for (let i = 0; i < array.length; i++) {
    if (head.x === array[i].x && head.y === array[i].y) return true;
  }
  return false;
}

/* ---------- TIC-TAC-TOE ---------- */
function startTicTacToe() {
  ticTacToeDiv.innerHTML = '';
  let turn = 'X';
  let board = Array(9).fill(null);

  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.addEventListener('click', function handler() {
      if (!board[i]) {
        board[i] = turn;
        cell.textContent = turn;
        if (checkWin(board, turn)) {
          alert(`🎉 ${turn} wins!`);
          startTicTacToe();
        } else if (board.every(cell => cell !== null)) {
          alert("It's a draw!");
          startTicTacToe();
        }
        turn = turn === 'X' ? 'O' : 'X';
      }
    });
    ticTacToeDiv.appendChild(cell);
  }
}

function checkWin(board, player) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  return wins.some(line => line.every(idx => board[idx] === player));
}