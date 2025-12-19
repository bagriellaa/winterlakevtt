// components/Minigames/MemoryGame.tsx - Classic card matching game

import React, { FC, useState, useEffect } from 'react';

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const MemoryGame: FC<{ onClose?: () => void }> = ({ onClose }) => {
  const emojis = ['🐕', '🐈', '🐇', '🦊', '🐻', '🐼', '🦁', '🐶'];
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [time, setTime] = useState(0);

  // Initialize game
  useEffect(() => {
    const shuffled = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, id) => ({ id, emoji, isFlipped: false, isMatched: false }));
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameWon(false);
    setTime(0);
  }, []);

  // Timer
  useEffect(() => {
    if (gameWon) return;
    const interval = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [gameWon]);

  // Check for match
  useEffect(() => {
    if (flipped.length !== 2) return;

    const [first, second] = flipped;
    if (cards[first].emoji === cards[second].emoji) {
      setMatched((prev) => [...prev, first, second]);
      setFlipped([]);
      setMoves((m) => m + 1);
    } else {
      setTimeout(() => setFlipped([]), 800);
      setMoves((m) => m + 1);
    }
  }, [flipped, cards]);

  // Check win
  useEffect(() => {
    if (matched.length === cards.length && cards.length > 0) {
      setGameWon(true);
    }
  }, [matched, cards.length]);

  const handleCardClick = (id: number) => {
    if (flipped.includes(id) || matched.includes(id) || gameWon || flipped.length === 2) return;
    setFlipped((prev) => [...prev, id]);
  };

  const getCardState = (id: number) => {
    if (matched.includes(id)) return 'matched';
    if (flipped.includes(id)) return 'flipped';
    return 'normal';
  };

  const resetGame = () => {
    const shuffled = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, id) => ({ id, emoji, isFlipped: false, isMatched: false }));
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameWon(false);
    setTime(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f3460] border-8 border-double border-[#00ff88] p-8 max-w-2xl w-full rounded-lg shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-[#00ff88]">🧠 MEMORY GAME 🧠</h1>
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
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-[#1a1a2e] border-4 border-[#00ff88] p-4 text-center">
            <p className="text-[#7ea8d8] text-sm">MOVES</p>
            <p className="text-3xl font-bold text-[#00ff88]">{moves}</p>
          </div>
          <div className="bg-[#1a1a2e] border-4 border-[#00ff88] p-4 text-center">
            <p className="text-[#7ea8d8] text-sm">TIME</p>
            <p className="text-3xl font-bold text-[#00ff88]">{formatTime(time)}</p>
          </div>
          <div className="bg-[#1a1a2e] border-4 border-[#00ff88] p-4 text-center">
            <p className="text-[#7ea8d8] text-sm">PAIRS</p>
            <p className="text-3xl font-bold text-[#00ff88]">{matched.length / 2}/8</p>
          </div>
        </div>

        {/* Game Board */}
        <div className="bg-[#1a1a2e] border-6 border-[#00171f] p-6 mb-6">
          <div className="grid grid-cols-4 gap-3">
            {cards.map((card) => {
              const state = getCardState(card.id);
              return (
                <button
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                  disabled={state === 'matched' || gameWon || flipped.length === 2}
                  className={`h-20 font-bold text-3xl border-4 transition-all transform ${
                    state === 'flipped'
                      ? 'bg-[#e94560] border-[#e94560] text-white scale-95'
                      : state === 'matched'
                        ? 'bg-[#00ff88] border-[#00ff88] text-[#1a1a2e] scale-95'
                        : 'bg-gradient-to-br from-[#0f3460] to-[#1a5490] border-[#00171f] hover:from-[#1a5490] hover:to-[#0f3460]'
                  }`}
                >
                  {state === 'normal' ? '?' : card.emoji}
                </button>
              );
            })}
          </div>
        </div>

        {/* Game Over */}
        {gameWon && (
          <div className="bg-gradient-to-r from-[#00ff88] to-[#00cc6a] border-4 border-[#00ff88] p-6 mb-6 text-center">
            <p className="text-[#1a1a2e] text-2xl font-bold">🎉 YOU WON! 🎉</p>
            <p className="text-[#1a1a2e] font-bold mt-2">
              Completed in {moves} moves and {formatTime(time)}
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            onClick={resetGame}
            className="flex-1 py-3 bg-[#00ff88] hover:bg-[#00cc6a] text-[#1a1a2e] font-bold border-2 border-[#1a1a2e]"
          >
            🔄 New Game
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
      </div>
    </div>
  );
};

export default MemoryGame;
