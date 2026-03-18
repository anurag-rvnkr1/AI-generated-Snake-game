import React, { useEffect, useRef, useState, useCallback } from 'react';

const GRID_SIZE = 20;
const CANVAS_SIZE = 400; // 20x20 grid of 20px squares
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 80; // ms per frame - faster for glitch feel

type Point = { x: number; y: number };

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Game state refs to avoid dependency issues in requestAnimationFrame
  const snakeRef = useRef<Point[]>(INITIAL_SNAKE);
  const directionRef = useRef<Point>(INITIAL_DIRECTION);
  const nextDirectionRef = useRef<Point>(INITIAL_DIRECTION);
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const lastUpdateRef = useRef<number>(0);
  const requestRef = useRef<number>();

  const generateFood = useCallback(() => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      isOccupied = snakeRef.current.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
    }
    foodRef.current = newFood!;
  }, []);

  const resetGame = useCallback(() => {
    snakeRef.current = [...INITIAL_SNAKE];
    directionRef.current = { ...INITIAL_DIRECTION };
    nextDirectionRef.current = { ...INITIAL_DIRECTION };
    setScore(0);
    setGameOver(false);
    setHasStarted(true);
    setIsPaused(false);
    generateFood();
  }, [generateFood]);

  const updateGame = useCallback((time: number) => {
    if (gameOver || isPaused || !hasStarted) {
      requestRef.current = requestAnimationFrame(updateGame);
      return;
    }

    if (time - lastUpdateRef.current > GAME_SPEED) {
      const currentSnake = [...snakeRef.current];
      directionRef.current = nextDirectionRef.current;
      const head = { ...currentSnake[0] };

      head.x += directionRef.current.x;
      head.y += directionRef.current.y;

      // Check wall collision
      if (
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return;
      }

      // Check self collision
      if (
        currentSnake.some((segment) => segment.x === head.x && segment.y === head.y)
      ) {
        setGameOver(true);
        return;
      }

      currentSnake.unshift(head);

      // Check food collision
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore((s) => s + 10);
        generateFood();
      } else {
        currentSnake.pop();
      }

      snakeRef.current = currentSnake;
      lastUpdateRef.current = time;
    }

    drawGame();
    requestRef.current = requestAnimationFrame(updateGame);
  }, [gameOver, isPaused, hasStarted, generateFood]);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000000'; 
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid lines (harsh, pixelated)
    ctx.strokeStyle = '#003333';
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_SIZE; i += CANVAS_SIZE / GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_SIZE, i);
      ctx.stroke();
    }

    const cellSize = CANVAS_SIZE / GRID_SIZE;

    // Draw food (Magenta Square)
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(
      foodRef.current.x * cellSize,
      foodRef.current.y * cellSize,
      cellSize,
      cellSize
    );
    
    // Random glitch effect on food
    if (Math.random() > 0.9) {
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(
        foodRef.current.x * cellSize + (Math.random() * 4 - 2),
        foodRef.current.y * cellSize + (Math.random() * 4 - 2),
        cellSize,
        cellSize
      );
    }

    // Draw snake (Cyan Squares)
    snakeRef.current.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#ffffff' : '#00ffff';
      
      ctx.fillRect(
        segment.x * cellSize,
        segment.y * cellSize,
        cellSize - 1,
        cellSize - 1
      );
      
      // Random glitch effect on snake body
      if (Math.random() > 0.95) {
        ctx.fillStyle = '#ff00ff';
        ctx.fillRect(
          segment.x * cellSize + (Math.random() * 6 - 3),
          segment.y * cellSize,
          cellSize - 1,
          cellSize - 1
        );
      }
    });

  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      const { x, y } = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted, gameOver]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateGame);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [updateGame]);

  // Initial draw
  useEffect(() => {
    if (!hasStarted) {
      drawGame();
    }
  }, [drawGame, hasStarted]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex justify-between w-full max-w-[400px] px-4 py-2 bg-black border-2 border-fuchsia-500 shadow-[4px_4px_0px_rgba(0,243,255,0.8)]">
        <div className="text-cyan-400 font-mono text-3xl font-bold tracking-widest">
          PTS:{score.toString().padStart(4, '0')}
        </div>
        <div className="text-fuchsia-500 font-mono text-2xl flex items-center animate-pulse">
          {isPaused ? 'ERR:PAUSED' : 'SYS:OK'}
        </div>
      </div>

      <div className="relative group p-1 bg-fuchsia-500">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="bg-black block"
        />
        
        {!hasStarted && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80">
            <button 
              onClick={resetGame}
              className="px-6 py-3 bg-transparent border-4 border-cyan-500 text-cyan-500 font-bold text-3xl tracking-widest hover:bg-cyan-500 hover:text-black transition-colors shadow-[4px_4px_0px_rgba(255,0,255,1)]"
            >
              INIT_SEQ
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 border-4 border-red-600">
            <h2 className="text-red-500 text-6xl font-black tracking-widest mb-2 glitch-text" data-text="FATAL_ERR">FATAL_ERR</h2>
            <p className="text-cyan-400 font-mono text-3xl mb-8">SCORE:{score}</p>
            <button 
              onClick={resetGame}
              className="px-6 py-3 bg-transparent border-4 border-fuchsia-500 text-fuchsia-500 font-bold text-3xl tracking-widest hover:bg-fuchsia-500 hover:text-black transition-colors shadow-[4px_4px_0px_rgba(0,243,255,1)]"
            >
              REBOOT
            </button>
          </div>
        )}
        
        {isPaused && hasStarted && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80">
            <h2 className="text-cyan-400 text-5xl font-black tracking-widest glitch-text" data-text="HALTED">HALTED</h2>
          </div>
        )}
      </div>
      
      <div className="text-fuchsia-500 text-xl font-mono text-center max-w-[400px] bg-black p-2 border-2 border-cyan-500 shadow-[2px_2px_0px_rgba(255,0,255,0.8)]">
        INPUT: [W,A,S,D] OR [ARROWS]<br/>
        INTERRUPT: [SPACE]
      </div>
    </div>
  );
}
