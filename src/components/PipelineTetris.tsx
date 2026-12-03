import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, RotateCw, X } from 'lucide-react';

const COLS = 10;
const ROWS = 16;

const EVENT_PIECES = [
  { label: 'SAP_CDC', shape: [[1, 1, 1, 1]] },
  { label: 'ONTOLOGY', shape: [[1, 1], [1, 1]] },
  { label: 'AML_TXN', shape: [[0, 1, 0], [1, 1, 1]] },
  { label: 'EDC_LOG', shape: [[1, 0], [1, 0], [1, 1]] },
  { label: 'FINOPS', shape: [[0, 1, 1], [1, 1, 0]] },
  { label: 'AIP_ACT', shape: [[1, 1, 0], [0, 1, 1]] },
] as const;

type Board = (string | null)[][];

interface Piece {
  x: number;
  y: number;
  shape: number[][];
  label: string;
}

interface GameState {
  board: Board;
  piece: Piece;
  score: number;
  lines: number;
  gameOver: boolean;
  paused: boolean;
}

function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<string | null>(COLS).fill(null));
}

function rotateMatrix(matrix: number[][]): number[][] {
  return matrix[0].map((_, c) => matrix.map((row) => row[c]).reverse());
}

function collides(b: Board, shape: number[][], ox: number, oy: number): boolean {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c;
      const ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && b[ny][nx]) return true;
    }
  }
  return false;
}

function randomPiece(): Piece {
  const tpl = EVENT_PIECES[Math.floor(Math.random() * EVENT_PIECES.length)];
  const shape = tpl.shape.map((r) => [...r]);
  return {
    x: Math.floor((COLS - shape[0].length) / 2),
    y: 0,
    shape,
    label: tpl.label,
  };
}

function initialGameState(): GameState {
  return {
    board: emptyBoard(),
    piece: randomPiece(),
    score: 0,
    lines: 0,
    gameOver: false,
    paused: false,
  };
}

function lockPieceState(state: GameState): GameState {
  const { board, piece } = state;
  const nextBoard = board.map((row) => [...row]);
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c] && piece.y + r >= 0 && piece.y + r < ROWS) {
        nextBoard[piece.y + r][piece.x + c] = piece.label;
      }
    }
  }

  const kept = nextBoard.filter((row) => row.some((cell) => cell === null));
  const cleared = ROWS - kept.length;
  while (kept.length < ROWS) kept.unshift(Array<string | null>(COLS).fill(null));

  const nextPiece = randomPiece();
  const isOver = collides(kept, nextPiece.shape, nextPiece.x, nextPiece.y);

  return {
    board: kept,
    piece: nextPiece,
    score: state.score + (cleared > 0 ? cleared * 120 : 10),
    lines: state.lines + cleared,
    gameOver: isOver,
    paused: state.paused,
  };
}

export default function PipelineTetris({ onClose }: { onClose: () => void }) {
  const [game, setGame] = useState<GameState>(() => initialGameState());

  const stepMove = useCallback((dx: number, dy: number) => {
    setGame((prev) => {
      if (prev.gameOver || prev.paused) return prev;
      if (!collides(prev.board, prev.piece.shape, prev.piece.x + dx, prev.piece.y + dy)) {
        return {
          ...prev,
          piece: { ...prev.piece, x: prev.piece.x + dx, y: prev.piece.y + dy },
        };
      }
      if (dy === 1) return lockPieceState(prev);
      return prev;
    });
  }, []);

  const rotate = useCallback(() => {
    setGame((prev) => {
      if (prev.gameOver || prev.paused) return prev;
      const rotated = rotateMatrix(prev.piece.shape);
      if (collides(prev.board, rotated, prev.piece.x, prev.piece.y)) return prev;
      return { ...prev, piece: { ...prev.piece, shape: rotated } };
    });
  }, []);

  const hardDrop = useCallback(() => {
    setGame((prev) => {
      if (prev.gameOver || prev.paused) return prev;
      let y = prev.piece.y;
      while (!collides(prev.board, prev.piece.shape, prev.piece.x, y + 1)) {
        y += 1;
      }
      return lockPieceState({ ...prev, piece: { ...prev.piece, y } });
    });
  }, []);

  useEffect(() => {
    if (game.gameOver || game.paused) return;
    const timer = window.setInterval(() => stepMove(0, 1), 540);
    return () => window.clearInterval(timer);
  }, [game.gameOver, game.paused, stepMove]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') stepMove(-1, 0);
      else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') stepMove(1, 0);
      else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') stepMove(0, 1);
      else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') rotate();
      else if (e.key === ' ') hardDrop();
      else if (e.key.toLowerCase() === 'p') {
        setGame((prev) => ({ ...prev, paused: !prev.paused }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hardDrop, onClose, rotate, stepMove]);

  const { board, piece, score, lines, gameOver, paused } = game;

  return (
    <div
      className="ds-tetris-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Pipeline Tetris hidden mini-game"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ds-tetris-modal">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/20">
          <div>
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-70 block">
              EASTER EGG // EVENT STREAM PACKER
            </span>
            <strong className="font-display text-lg">Pipeline Tetris</strong>
          </div>
          <button
            type="button"
            data-ds
            className="ds-tetris-close"
            aria-label="Close Pipeline Tetris"
            onClick={onClose}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 py-3 font-mono text-xs">
          <span>STREAM: {piece.label}</span>
          <span>CLEARED: {lines}</span>
          <span>THROUGHPUT: {score}</span>
        </div>

        <div className="ds-tetris-grid" role="grid" aria-label="Pipeline Tetris board">
          {board.map((row, r) =>
            row.map((cell, c) => {
              const pr = r - piece.y;
              const pc = c - piece.x;
              const isActive =
                !gameOver &&
                pr >= 0 &&
                pr < piece.shape.length &&
                pc >= 0 &&
                pc < piece.shape[pr].length &&
                piece.shape[pr][pc] === 1;
              const filled = Boolean(cell) || isActive;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`ds-tetris-cell ${filled ? 'is-filled' : ''} ${
                    isActive ? 'is-active' : ''
                  }`}
                />
              );
            }),
          )}
        </div>

        {gameOver && (
          <div className="mt-3 p-3 border border-white/40 text-center font-mono text-xs">
            PIPELINE OVERFLOW — SCORE {score}.{' '}
            <button
              type="button"
              data-ds
              className="underline ml-2"
              onClick={() => setGame(initialGameState())}
            >
              Restart
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-ds
              className="ds-tetris-ctrl"
              aria-label="Move left"
              onClick={() => stepMove(-1, 0)}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-ds
              className="ds-tetris-ctrl"
              aria-label="Rotate block"
              onClick={rotate}
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-ds
              className="ds-tetris-ctrl"
              aria-label="Move right"
              onClick={() => stepMove(1, 0)}
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-ds
              className="ds-tetris-ctrl"
              aria-label="Drop block"
              onClick={hardDrop}
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <button
              type="button"
              data-ds
              className="ds-tetris-ctrl px-2.5"
              onClick={() => setGame((prev) => ({ ...prev, paused: !prev.paused }))}
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              data-ds
              className="ds-tetris-ctrl px-2.5"
              onClick={() => setGame(initialGameState())}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
