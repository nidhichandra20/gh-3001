const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const cells = Array.from(document.querySelectorAll(".cell"));
const modePicker = document.querySelector("#game-mode");
const statusMessage = document.querySelector("#game-status");
const turnLabel = document.querySelector("#turn-label");
const roundBadge = document.querySelector("#round-badge");
const xScore = document.querySelector("#x-score");
const oScore = document.querySelector("#o-score");
const drawScore = document.querySelector("#draw-score");
const xScoreLabel = document.querySelector("#x-score-label");
const oScoreLabel = document.querySelector("#o-score-label");

let board = Array(9).fill(null);
let currentPlayer = "X";
let gameOver = false;
let computerTimer = null;
let round = 1;
const scores = { X: 0, O: 0, draws: 0 };

function getWinningLine(position, player, currentBoard = board) {
  return winningLines.find((line) =>
    line.includes(position) && line.every((index) => currentBoard[index] === player)
  );
}

function renderBoard(winningLine = []) {
  cells.forEach((cell, index) => {
    const mark = board[index];
    cell.textContent = mark ?? "";
    cell.classList.toggle("mark-o", mark === "O");
    cell.classList.toggle("winning-cell", winningLine.includes(index));
    const computerTurn = modePicker.value === "spectator"
      || (modePicker.value === "computer" && currentPlayer === "O");
    cell.disabled = Boolean(mark) || gameOver || computerTurn;
    cell.setAttribute(
      "aria-label",
      `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${mark ?? "empty"}`
    );
  });
}

function setTurnStatus() {
  if (modePicker.value === "spectator") {
    statusMessage.textContent = `Computer ${currentPlayer}'s turn`;
  } else if (modePicker.value === "computer") {
    statusMessage.textContent = currentPlayer === "X" ? "Your turn" : "Computer is thinking…";
  } else {
    statusMessage.textContent = `Player ${currentPlayer}'s turn`;
  }
  turnLabel.textContent = `${currentPlayer} to play`;
}

function updateScores() {
  xScore.textContent = scores.X;
  oScore.textContent = scores.O;
  drawScore.textContent = scores.draws;
}

function updateModeLabels() {
  const mode = modePicker.value;
  xScoreLabel.textContent = mode === "computer" ? "YOU" : mode === "spectator" ? "CPU X" : "PLAYER 1";
  oScoreLabel.textContent = mode === "local" ? "PLAYER 2" : "CPU O";
}

function finishRound(message, winningLine = []) {
  gameOver = true;
  clearTimeout(computerTimer);
  statusMessage.textContent = message;
  turnLabel.textContent = "Round complete";
  renderBoard(winningLine);
}

function makeMove(position) {
  if (gameOver || board[position] !== null) {
    return;
  }

  board[position] = currentPlayer;
  const winningLine = getWinningLine(position, currentPlayer);

  if (winningLine) {
    scores[currentPlayer] += 1;
    updateScores();
    const winner = modePicker.value === "spectator"
      ? `Computer ${currentPlayer} wins!`
      : modePicker.value === "computer"
      ? (currentPlayer === "X" ? "You win!" : "Computer wins!")
      : `Player ${currentPlayer} wins!`;
    renderBoard(winningLine);
    finishRound(winner, winningLine);
    return;
  }

  if (board.every(Boolean)) {
    scores.draws += 1;
    updateScores();
    finishRound("It's a draw!");
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  setTurnStatus();
  renderBoard();

  if (modePicker.value === "spectator" || (modePicker.value === "computer" && currentPlayer === "O")) {
    computerTimer = window.setTimeout(makeComputerMove, 420);
  }
}

function chooseComputerMove() {
  const available = board
    .map((mark, index) => (mark === null ? index : -1))
    .filter((index) => index !== -1);

  const opponent = currentPlayer === "X" ? "O" : "X";
  for (const player of [currentPlayer, opponent]) {
    for (const position of available) {
      const candidate = [...board];
      candidate[position] = player;
      if (getWinningLine(position, player, candidate)) {
        return position;
      }
    }
  }

  const preferred = [4, 0, 2, 6, 8].filter((position) => available.includes(position));
  const choices = preferred.length > 0 ? preferred : available;
  return choices[Math.floor(Math.random() * choices.length)];
}

function makeComputerMove() {
  const isComputerTurn = modePicker.value === "spectator"
    || (modePicker.value === "computer" && currentPlayer === "O");
  if (gameOver || !isComputerTurn) {
    return;
  }
  makeMove(chooseComputerMove());
}

function startNewGame() {
  clearTimeout(computerTimer);
  board = Array(9).fill(null);
  currentPlayer = "X";
  gameOver = false;
  roundBadge.textContent = `ROUND ${String(round).padStart(2, "0")}`;
  setTurnStatus();
  renderBoard();
  if (modePicker.value === "spectator") {
    computerTimer = window.setTimeout(makeComputerMove, 420);
  }
}

cells.forEach((cell) => {
  cell.addEventListener("click", () => makeMove(Number(cell.dataset.cell)));
});

document.querySelector("#new-game").addEventListener("click", () => {
  round += 1;
  startNewGame();
});

modePicker.addEventListener("change", () => {
  updateModeLabels();
  startNewGame();
});

document.querySelector("#reset-scores").addEventListener("click", () => {
  scores.X = 0;
  scores.O = 0;
  scores.draws = 0;
  updateScores();
  round = 1;
  startNewGame();
});

updateModeLabels();
updateScores();
startNewGame();
