import { describe, expect, it } from "vitest";
import {
  WIN_LINES,
  createEmptyBoard,
  detectWinner,
  getBestMove,
  getOpponent,
  isDraw,
  type Board,
  type Mark,
} from "./ticTacToe";

describe("detectWinner", () => {
  it.each(WIN_LINES)("detects winning line %j for X and O", (a, b, c) => {
    for (const mark of ["X", "O"] as Mark[]) {
      const board = createEmptyBoard();
      board[a] = mark;
      board[b] = mark;
      board[c] = mark;

      const result = detectWinner(board);
      expect(result).toEqual({ winner: mark, line: [a, b, c] });
    }
  });

  it("returns null on an empty or non-winning board", () => {
    expect(detectWinner(createEmptyBoard())).toBeNull();
    const partial: Board = ["X", "O", "X", null, "O", null, null, null, null];
    expect(detectWinner(partial)).toBeNull();
  });
});

describe("isDraw", () => {
  it("returns true for a full board with no winner", () => {
    const drawBoard: Board = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];
    expect(detectWinner(drawBoard)).toBeNull();
    expect(isDraw(drawBoard)).toBe(true);
  });

  it("returns false if there is a winner even when full", () => {
    const winBoard: Board = ["X", "X", "X", "O", "O", "X", "O", "X", "O"];
    expect(detectWinner(winBoard)?.winner).toBe("X");
    expect(isDraw(winBoard)).toBe(false);
  });

  it("returns false when moves remain", () => {
    const partial: Board = ["X", "O", null, null, null, null, null, null, null];
    expect(isDraw(partial)).toBe(false);
  });
});

describe("Unbeatable minimax AI", () => {
  function assertNeverLoses(aiMark: Mark, humanStarts: boolean) {
    const humanMark = getOpponent(aiMark);
    const cache = new Map<string, boolean>();

    function explore(board: Board, turn: Mark): boolean {
      const win = detectWinner(board);
      if (win) {
        return win.winner !== humanMark;
      }
      if (isDraw(board)) return true;

      const key = `${turn}:${board.map((c) => c ?? "-").join("")}`;
      const memo = cache.get(key);
      if (memo !== undefined) return memo;

      let ok = true;
      if (turn === aiMark) {
        const move = getBestMove(board, aiMark);
        const next = board.slice();
        next[move] = aiMark;
        ok = explore(next, humanMark);
      } else {
        for (let i = 0; i < 9; i++) {
          if (board[i] !== null) continue;
          const next = board.slice();
          next[i] = humanMark;
          if (!explore(next, aiMark)) {
            ok = false;
            break;
          }
        }
      }

      cache.set(key, ok);
      return ok;
    }

    const startTurn = humanStarts ? humanMark : aiMark;
    expect(explore(createEmptyBoard(), startTurn)).toBe(true);
  }

  it("never loses when playing O and human moves first", () => {
    assertNeverLoses("O", true);
  });

  it("never loses when playing X and AI moves first", () => {
    assertNeverLoses("X", false);
  });
});
