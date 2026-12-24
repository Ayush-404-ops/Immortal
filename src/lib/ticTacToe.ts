export type Mark = "X" | "O";
export type Cell = Mark | null;
export type Board = Cell[];
export type Difficulty = "easy" | "unbeatable";
export type GameMode = "cpu" | "local";

export const WIN_LINES: readonly [number, number, number][] = [
  // Rows
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // Columns
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // Diagonals
  [0, 4, 8],
  [2, 4, 6],
];

export interface WinnerResult {
  winner: Mark;
  line: [number, number, number];
}

export function createEmptyBoard(): Board {
  return Array<Cell>(9).fill(null);
}

export function getOpponent(mark: Mark): Mark {
  return mark === "X" ? "O" : "X";
}

export function getAvailableMoves(board: Board): number[] {
  const moves: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

export function detectWinner(board: Board): WinnerResult | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark !== null && mark === board[b] && mark === board[c]) {
      return { winner: mark, line: [a, b, c] };
    }
  }
  return null;
}

export function isDraw(board: Board): boolean {
  return detectWinner(board) === null && getAvailableMoves(board).length === 0;
}

export function applyMove(board: Board, index: number, mark: Mark): Board {
  if (index < 0 || index > 8 || board[index] !== null) return board;
  const next = board.slice();
  next[index] = mark;
  return next;
}

/**
 * Minimax with depth-adjusted scoring so the AI prefers faster wins
 * and slower losses, guaranteeing it never loses with optimal play.
 */
function minimax(
  board: Board,
  isMaximizing: boolean,
  aiMark: Mark,
  humanMark: Mark,
  depth: number
): number {
  const result = detectWinner(board);
  if (result) {
    return result.winner === aiMark ? 10 - depth : depth - 10;
  }

  const moves = getAvailableMoves(board);
  if (moves.length === 0) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (const move of moves) {
      board[move] = aiMark;
      const score = minimax(board, false, aiMark, humanMark, depth + 1);
      board[move] = null;
      if (score > best) best = score;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      board[move] = humanMark;
      const score = minimax(board, true, aiMark, humanMark, depth + 1);
      board[move] = null;
      if (score < best) best = score;
    }
    return best;
  }
}

export function getBestMove(board: Board, aiMark: Mark): number {
  const moves = getAvailableMoves(board);
  if (moves.length === 0) return -1;

  // Instant opening optimization on completely empty board
  if (moves.length === 9) return 4;

  const humanMark = getOpponent(aiMark);
  const working = board.slice();
  let bestScore = -Infinity;
  let bestMove = moves[0];

  for (const move of moves) {
    working[move] = aiMark;
    const score = minimax(working, false, aiMark, humanMark, 0);
    working[move] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

export function getRandomMove(board: Board, rng: () => number = Math.random): number {
  const moves = getAvailableMoves(board);
  if (moves.length === 0) return -1;
  return moves[Math.floor(rng() * moves.length)];
}

export function getComputerMove(
  board: Board,
  aiMark: Mark,
  difficulty: Difficulty,
  rng: () => number = Math.random
): number {
  if (difficulty === "easy") {
    return getRandomMove(board, rng);
  }
  return getBestMove(board, aiMark);
}
