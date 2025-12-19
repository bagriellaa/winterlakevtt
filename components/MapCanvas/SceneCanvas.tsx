// components/MapCanvas/SceneCanvas.tsx - Interactive scene with Fog of War

import React, { FC, useRef, useEffect, useState } from 'react';

interface Token {
  id: string;
  x: number;
  y: number;
  size: number;
  emoji: string;
  color: string;
  isPC: boolean;
}

interface FogOfWarState {
  x: number;
  y: number;
  radius: number;
}

const SceneCanvas: FC<{ onClose?: () => void }> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tokens, setTokens] = useState<Token[]>([
    { id: '1', x: 100, y: 100, size: 40, emoji: '🧙', color: '#e94560', isPC: true },
    { id: '2', x: 300, y: 150, size: 40, emoji: '⚔️', color: '#00ff88', isPC: true },
    { id: '3', x: 150, y: 300, size: 40, emoji: '🧟', color: '#7ea8d8', isPC: false },
  ]);
  const [fogOfWar, setFogOfWar] = useState<FogOfWarState[]>([
    { x: 100, y: 100, radius: 150 },
    { x: 300, y: 150, radius: 150 },
  ]);
  const [selectedToken, setSelectedToken] = useState<string | null>(null);
  const [gridSize, setGridSize] = useState(40);
  const [showFog, setShowFog] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#0f3460';
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw background terrain (subtle)
    ctx.fillStyle = '#16213e';
    ctx.globalAlpha = 0.3;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;

    // Draw tokens
    tokens.forEach((token) => {
      // Token circle
      ctx.fillStyle = token.color;
      ctx.beginPath();
      ctx.arc(token.x, token.y, token.size, 0, Math.PI * 2);
      ctx.fill();

      // Border
      ctx.strokeStyle = selectedToken === token.id ? '#ffff00' : '#000';
      ctx.lineWidth = selectedToken === token.id ? 3 : 2;
      ctx.stroke();

      // Emoji
      ctx.font = `${token.size}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(token.emoji, token.x, token.y);

      // Label
      ctx.fillStyle = '#e0e1dd';
      ctx.font = '10px Arial';
      ctx.fillText(token.isPC ? '(PC)' : '(Enemy)', token.x, token.y + token.size + 12);
    });

    // Draw Fog of War (if enabled)
    if (showFog) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Clear fog areas for each vision source
      fogOfWar.forEach((fog) => {
        ctx.clearRect(fog.x - fog.radius, fog.y - fog.radius, fog.radius * 2, fog.radius * 2);

        // Gradient edge for soft vision boundary
        const gradient = ctx.createRadialGradient(fog.x, fog.y, fog.radius * 0.8, fog.x, fog.y, fog.radius);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
        ctx.fillStyle = gradient;
        ctx.fillRect(fog.x - fog.radius, fog.y - fog.radius, fog.radius * 2, fog.radius * 2);
      });
    }

    // Draw vision radius circles (for editing)
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    fogOfWar.forEach((fog) => {
      ctx.beginPath();
      ctx.arc(fog.x, fog.y, fog.radius, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }, [tokens, fogOfWar, selectedToken, gridSize, showFog]);

  // Handle canvas click
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicked on token
    const clickedToken = tokens.find((t) => {
      const distance = Math.sqrt((t.x - x) ** 2 + (t.y - y) ** 2);
      return distance < t.size;
    });

    if (clickedToken) {
      setSelectedToken(clickedToken.id);
      setDragging(true);
      setDragOffset({ x: x - clickedToken.x, y: y - clickedToken.y });
    }
  };

  // Handle mouse move (for dragging)
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragging || !selectedToken) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - dragOffset.x;
    const y = e.clientY - rect.top - dragOffset.y;

    // Snap to grid
    const snappedX = Math.round(x / gridSize) * gridSize;
    const snappedY = Math.round(y / gridSize) * gridSize;

    setTokens((prev) =>
      prev.map((t) => (t.id === selectedToken ? { ...t, x: snappedX, y: snappedY } : t))
    );

    // Update fog of war for PC tokens
    const token = tokens.find((t) => t.id === selectedToken);
    if (token?.isPC) {
      setFogOfWar((prev) =>
        prev.map((f, idx) =>
          idx === tokens.findIndex((t) => t.id === selectedToken) ? { ...f, x: snappedX, y: snappedY } : f
        )
      );
    }
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  return (
    <div className="w-full h-full bg-[#00171f] rounded-lg overflow-hidden flex flex-col">
      <div className="bg-[#0f3460] border-b-2 border-[#e94560] p-3 flex justify-between items-center">
        <h2 className="text-xl font-bold text-[#e0e1dd]">🗺️ Scene Canvas (Fog of War)</h2>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 text-sm text-[#7ea8d8]">
            <input
              type="checkbox"
              checked={showFog}
              onChange={(e) => setShowFog(e.target.checked)}
              className="cursor-pointer"
            />
            Show Fog
          </label>
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1 bg-[#c84c4c] hover:bg-red-700 text-white font-bold text-sm"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 bg-[#1a1a2e] rounded border-2 border-[#e94560] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full h-full cursor-move"
          />
        </div>

        {/* Controls */}
        <div className="w-64 bg-[#0f3460] border-2 border-[#e94560] rounded p-4 flex flex-col gap-4 overflow-y-auto">
          <div>
            <label className="block text-sm font-bold text-[#e0e1dd] mb-2">Grid Size: {gridSize}px</label>
            <input
              type="range"
              min="10"
              max="80"
              value={gridSize}
              onChange={(e) => setGridSize(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#e0e1dd] mb-2">Vision Radius:</label>
            {fogOfWar.length > 0 && selectedToken && (
              <input
                type="range"
                min="50"
                max="300"
                value={
                  fogOfWar[tokens.findIndex((t) => t.id === selectedToken)]?.radius || 150
                }
                onChange={(e) => {
                  const idx = tokens.findIndex((t) => t.id === selectedToken);
                  setFogOfWar((prev) =>
                    prev.map((f, i) => (i === idx ? { ...f, radius: Number(e.target.value) } : f))
                  );
                }}
                className="w-full"
              />
            )}
          </div>

          <div className="border-t border-[#e94560] pt-4">
            <h4 className="font-bold text-[#e0e1dd] mb-2">Tokens</h4>
            <div className="space-y-2">
              {tokens.map((token) => (
                <button
                  key={token.id}
                  onClick={() => setSelectedToken(token.id)}
                  className={`w-full p-2 rounded text-sm text-left transition ${
                    selectedToken === token.id
                      ? 'bg-[#e94560] text-white'
                      : 'bg-[#1a1a2e] text-[#7ea8d8] hover:bg-[#1a5490]'
                  }`}
                >
                  <span className="text-lg mr-2">{token.emoji}</span>
                  {token.isPC ? 'PC' : 'Enemy'} @ ({token.x}, {token.y})
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-[#7ea8d8] bg-[#1a1a2e] p-2 rounded">
            💡 <strong>Tip:</strong> Click and drag tokens to move them. Vision circles update automatically for PCs.
          </div>
        </div>
      </div>
    </div>
  );
};

export default SceneCanvas;
