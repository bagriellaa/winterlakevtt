// components/Minigames/PuzzleGame.tsx - Sliding 15-tile puzzle

import React, { FC, useState, useEffect } from 'react';

interface Tile {
  id: number;
  position: number;
}

const PuzzleGame: FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [time, setTime] = useState(0);

  // Initialize puzzle
  useEffect(() => {
    shufflePuzzle();
  }, []);

  // Timer
  useEffect(() => {
    if (gameWon) return;
    const interval = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [gameWon]);

  const shufflePuzzle = () => {
    let initial = Array.from({ length: 16 }, (_, i) => ({ id: i, position: i }));
    
    // Shuffle by making valid moves
    let empty = 15;
    for (let i = 0; i < 100; i++) {
      const neighbors = getNeighbors(empty);
      const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
      [initial[empty], initial[randomNeighbor]] = [initial[randomNeighbor], initial[empty]];
      empty = randomNeighbor;
    }

    setTiles(initial);
    setMoves(0);
    setGameWon(false);
    setTime(0);
  };

  const getNeighbors = (pos: number): number[] => {
    const neighbors: number[] = [];
    const col = pos % 4;
    const row = Math.floor(pos / 4);

    if (row > 0) neighbors.push(pos - 4);
    if (row < 3) neighbors.push(pos + 4);
    if (col > 0) neighbors.push(pos - 1);
    if (col < 3) neighbors.push(pos + 1);

    return neighbors;
  };

  const handleTileClick = (clickedId: number) => {
    if (gameWon) return;

    const emptyIdx = tiles.findIndex((t) => t.id === 15);
    const clickedIdx = tiles.findIndex((t) => t.id === clickedId);

    if (getNeighbors(emptyIdx).includes(clickedIdx)) {
      const newTiles = [...tiles];
      [newTiles[emptyIdx], newTiles[clickedIdx]] = [newTiles[clickedIdx], newTiles[emptyIdx]];
      setTiles(newTiles);
      setMoves((m) => m + 1);

      // Check win condition
      const isSolved = newTiles.every((tile, idx) => tile.id === idx);
      if (isSolved) {
        setGameWon(true);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getTileColor = (id: number): string => {
    const colors = [
      '#e94560',
      '#ff6b7a',
      '#ff8fa3',
      '#ffb3c1',
      '#00ff88',
      '#00cc6a',
      '#7ea8d8',
      '#5a7cb8',
      '#ffd700',
      '#ffed4e',
      '#a78bfa',
      '#c4b5fd',
      '#fb7185',
      '#f87171',
      '#fca5a5',
    ];
    return colors[id] || '#00171f';
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f3460] border-8 border-double border-[#ffd700] p-8 max-w-md w-full rounded-lg shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-[#ffd700]">🧩 PUZZLE 🧩</h1>
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#c84c4c] hover:bg-red-700 text-white font-bold border-2 border-[#00171f]"
            >
              ✕ Close
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-[#1a1a2e] border-4 border-[#ffd700] p-3 text-center">
            <p className="text-[#7ea8d8] text-xs">MOVES</p>
            <p className="text-2xl font-bold text-[#ffd700]">{moves}</p>
          </div>
          <div className="bg-[#1a1a2e] border-4 border-[#ffd700] p-3 text-center">
            <p className="text-[#7ea8d8] text-xs">TIME</p>
            <p className="text-2xl font-bold text-[#ffd700]">{formatTime(time)}</p>
          </div>
        </div>

        {/* Puzzle Board */}
        <div className="bg-[#1a1a2e] border-6 border-[#00171f] p-4 mb-6">
          <div className="grid grid-cols-4 gap-2 aspect-square">
            {tiles.map((tile) => (
              <button
                key={tile.id}
                onClick={() => handleTileClick(tile.id)}
                disabled={tile.id === 15 || gameWon}
                className={`border-2 font-bold text-xl transition-all transform ${
                  tile.id === 15
                    ? 'bg-[#1a1a2e] border-[#1a1a2e] cursor-default'
                    : `border-[#00171f] text-white hover:scale-105 cursor-pointer`
                }`}
                style={
                  tile.id !== 15
                    ? {
                        backgroundColor: getTileColor(tile.id),
                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                      }
                    : {}
                }
              >
                {tile.id !== 15 && tile.id + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Game Over */}
        {gameWon && (
          <div className="bg-gradient-to-r from-[#ffd700] to-[#ffed4e] border-4 border-[#ffd700] p-4 mb-6 text-center">
            <p className="text-[#1a1a2e] text-xl font-bold">🎉 SOLVED! 🎉</p>
            <p className="text-[#1a1a2e] text-sm font-bold mt-1">
              {moves} moves in {formatTime(time)}
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            onClick={shufflePuzzle}
            className="flex-1 py-3 bg-[#ffd700] hover:bg-[#ffed4e] text-[#1a1a2e] font-bold border-2 border-[#1a1a2e]"
          >
            🔄 Reset
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-[#7ea8d8] hover:bg-[#5a7cb8] text-white font-bold border-2 border-[#1a1a2e]"
            >
              Back
            </button>
          )}
        </div>

        {/* Tips */}
        <p className="text-center text-xs text-[#7ea8d8] mt-4">
          💡 Click tiles adjacent to the empty space to move them
        </p>
      </div>
    </div>
  );
};

export default PuzzleGame;
