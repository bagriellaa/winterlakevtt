// components/Minigames/DiceRoller.tsx - 3D Dice Roller game

import React, { FC, useState } from 'react';

interface DiceResult {
  dice: number[];
  total: number;
  timestamp: number;
}

const DiceRoller: FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [diceCount, setDiceCount] = useState(1);
  const [diceType, setDiceType] = useState(20);
  const [results, setResults] = useState<DiceResult[]>([]);
  const [rolling, setRolling] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0, z: 0 });

  const rollDice = async () => {
    setRolling(true);

    // Animate rolling
    const rollInterval = setInterval(() => {
      setRotation({
        x: Math.random() * 360,
        y: Math.random() * 360,
        z: Math.random() * 360,
      });
    }, 50);

    // Wait for animation
    await new Promise((resolve) => setTimeout(resolve, 500));
    clearInterval(rollInterval);

    // Generate results
    const dice: number[] = [];
    for (let i = 0; i < diceCount; i++) {
      dice.push(Math.floor(Math.random() * diceType) + 1);
    }

    const total = dice.reduce((a, b) => a + b, 0);
    setResults((prev) => [{ dice, total, timestamp: Date.now() }, ...prev.slice(0, 9)]);
    setRolling(false);

    // Final rotation
    setRotation({
      x: Math.random() * 10,
      y: Math.random() * 10,
      z: Math.random() * 10,
    });
  };

  const diceEmoji: Record<number, string> = {
    4: '⚡',
    6: '🎲',
    8: '💎',
    12: '⭐',
    20: '🔷',
    100: '🎰',
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f3460] border-8 border-double border-[#e94560] p-8 max-w-2xl w-full rounded-lg shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-[#e0e1dd]">🎲 DICE ROLLER 🎲</h1>
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#c84c4c] hover:bg-red-700 text-white font-bold border-2 border-[#00171f]"
            >
              ✕ Close
            </button>
          )}
        </div>

        <div className="bg-[#1a1a2e] border-4 border-[#00171f] p-6 mb-6">
          {/* 3D Dice Display */}
          <div className="flex justify-center mb-8">
            <div
              className="w-32 h-32 bg-gradient-to-br from-white to-[#ccc] border-4 border-[#666] flex items-center justify-center text-6xl font-bold text-[#000] shadow-lg"
              style={{
                transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) rotateZ(${rotation.z}deg)`,
                transition: rolling ? 'none' : 'transform 0.3s ease-out',
                borderRadius: '8px',
              }}
            >
              {diceEmoji[diceType] || '🎲'}
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-lg font-bold text-[#e0e1dd] block mb-2">
                Number of Dice: {diceCount}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={diceCount}
                onChange={(e) => setDiceCount(Number(e.target.value))}
                className="w-full h-2 bg-[#0f3460] rounded"
              />
            </div>

            <div>
              <label className="text-lg font-bold text-[#e0e1dd] block mb-2">Dice Type:</label>
              <div className="grid grid-cols-6 gap-2">
                {[4, 6, 8, 12, 20, 100].map((type) => (
                  <button
                    key={type}
                    onClick={() => setDiceType(type)}
                    className={`py-2 font-bold border-2 border-[#00171f] transition ${
                      diceType === type
                        ? 'bg-[#e94560] text-white'
                        : 'bg-[#0f3460] text-[#e0e1dd] hover:bg-[#1a5490]'
                    }`}
                  >
                    d{type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Roll Button */}
          <button
            onClick={rollDice}
            disabled={rolling}
            className="w-full py-4 bg-gradient-to-r from-[#e94560] to-[#ff6b7a] hover:from-[#ff6b7a] hover:to-[#e94560] text-white font-bold text-2xl border-4 border-white shadow-lg disabled:opacity-50 transition mb-6"
          >
            {rolling ? '🎲 ROLLING... 🎲' : '🎲 ROLL DICE 🎲'}
          </button>

          {/* Last Result */}
          {results.length > 0 && (
            <div className="bg-[#0f3460] border-4 border-[#e94560] p-4 mb-4">
              <h3 className="text-2xl font-bold text-[#e0e1dd] mb-2">Last Roll:</h3>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-lg text-[#7ea8d8]">
                    Rolled: {results[0].dice.join(' + ')}
                  </p>
                  <p className="text-3xl font-bold text-[#e94560]">Total: {results[0].total}</p>
                </div>
                <div className="text-6xl">{diceEmoji[diceType] || '🎲'}</div>
              </div>
            </div>
          )}

          {/* History */}
          {results.length > 1 && (
            <div className="bg-[#1a1a2e] border-2 border-[#00171f] p-4">
              <h4 className="text-lg font-bold text-[#e0e1dd] mb-2">History:</h4>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {results.slice(1, 10).map((result, idx) => (
                  <p key={idx} className="text-sm text-[#7ea8d8]">
                    {idx + 1}. {result.dice.join('+')} = <span className="text-[#e94560] font-bold">{result.total}</span>
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="text-center text-xs text-[#7ea8d8]">
          <p>💡 Tip: d20 for skill checks, d6 for damage, d100 for percentiles!</p>
        </div>
      </div>
    </div>
  );
};

export default DiceRoller;
