// components/BrowserWindow/BrowserWindow.tsx - Satirical retro browser with mini-games

import React, { FC, useState } from 'react';
import DiceRoller from '../Minigames/DiceRoller';
import MemoryGame from '../Minigames/MemoryGame';
import PuzzleGame from '../Minigames/PuzzleGame';

interface BrowserSite {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  url?: string;
}

interface BrowserWindowProps {
  initialSite?: BrowserSite;
  sites: BrowserSite[];
  onSiteSelect: (site: BrowserSite) => void;
  onClose: () => void;
}

const BROWSER_SITES: BrowserSite[] = [
  {
    id: 'coolgamer',
    name: '🎮 CoolGamer.net',
    description: '✨ THE COOLEST GAMES ONLINE ✨',
    color: '#ff00ff',
    icon: '🎯',
  },
  {
    id: 'futuretech',
    name: '🚀 FUTURE TECH AI™',
    description: 'Chat with Our AI!!! TOTALLY REAL',
    color: '#00ffff',
    icon: '🤖',
  },
  {
    id: 'news',
    name: '📰 Local News',
    description: 'Latest News from Winterlake',
    color: '#ffff00',
    icon: '📡',
  },
  {
    id: 'arcade',
    name: '🎯 The Arcade',
    description: 'Play. Win. Repeat.',
    color: '#ff6600',
    icon: '🕹️',
  },
];

const BrowserWindow: FC<BrowserWindowProps> = ({ sites = BROWSER_SITES, onSiteSelect, onClose }) => {
  const [currentSite, setCurrentSite] = useState<BrowserSite | null>(null);
  const [addressBar, setAddressBar] = useState('https://winterlake-vtt.net');
  const [openGame, setOpenGame] = useState<string | null>(null);

  const handleSiteClick = (site: BrowserSite) => {
    setCurrentSite(site);
    setAddressBar(`https://${site.id}.winterlake-vtt.net`);
    onSiteSelect(site);
  };

  const handleBack = () => {
    setCurrentSite(null);
    setAddressBar('https://winterlake-vtt.net');
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 p-4">
      <div
        className="w-full max-w-3xl h-[600px] bg-gradient-to-b from-[#c0c0c0] to-[#dfdfdf] border-4 border-double"
        style={{ boxShadow: 'inset 1px 1px 0px #ffffff, inset -1px -1px 0px #808080' }}
      >
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-[#000080] to-[#0000ff] px-2 py-1 flex justify-between items-center">
          <span className="text-white text-sm font-bold">Winterlake Browser v0.95 Beta</span>
          <button
            onClick={onClose}
            className="w-6 h-5 bg-[#c0c0c0] border-2 border-double flex items-center justify-center text-xs font-bold hover:bg-[#dfdfdf]"
          >
            ✕
          </button>
        </div>

        {/* Menu Bar */}
        <div className="bg-[#c0c0c0] px-2 py-1 border-b-2 border-[#808080] text-xs flex gap-4">
          <span className="hover:bg-[#000080] hover:text-white px-2 cursor-pointer">File</span>
          <span className="hover:bg-[#000080] hover:text-white px-2 cursor-pointer">Edit</span>
          <span className="hover:bg-[#000080] hover:text-white px-2 cursor-pointer">View</span>
          <span className="hover:bg-[#000080] hover:text-white px-2 cursor-pointer">Favorites</span>
          <span className="hover:bg-[#000080] hover:text-white px-2 cursor-pointer">Help</span>
        </div>

        {/* Toolbar */}
        <div className="bg-[#c0c0c0] px-2 py-2 border-b-2 border-[#808080] flex gap-1 items-center">
          <button
            onClick={handleBack}
            className="px-2 py-1 bg-[#c0c0c0] border-2 border-outset text-xs font-bold hover:border-[#808080]"
          >
            ← Back
          </button>
          <button
            className="px-2 py-1 bg-[#c0c0c0] border-2 border-outset text-xs font-bold hover:border-[#808080] disabled:opacity-50"
            disabled
          >
            → Forward
          </button>
          <button
            className="px-2 py-1 bg-[#c0c0c0] border-2 border-outset text-xs font-bold hover:border-[#808080]"
          >
            ⟳ Refresh
          </button>
          <button
            className="px-2 py-1 bg-[#c0c0c0] border-2 border-outset text-xs font-bold hover:border-[#808080]"
          >
            ⊗ Stop
          </button>

          <div className="flex-1 mx-2">
            <input
              type="text"
              value={addressBar}
              readOnly
              className="w-full px-2 py-1 bg-white border-2 border-inset text-xs"
            />
          </div>
          <button
            className="px-2 py-1 bg-[#c0c0c0] border-2 border-outset text-xs font-bold hover:border-[#808080]"
          >
            🔍 Search
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white overflow-auto p-4 text-[#000080]">
          {!currentSite ? (
            <div className="text-center">
              <h1 className="text-4xl font-bold mb-4" style={{ textShadow: '2px 2px 4px yellow' }}>
                💫 WELCOME TO WINTERLAKE INTERNET 💫
              </h1>

              <p className="text-lg mb-6 font-bold">
                ✨ ✨ ✨ YOU'VE GOT MAGIC! ✨ ✨ ✨
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {sites.map((site) => (
                  <button
                    key={site.id}
                    onClick={() => handleSiteClick(site)}
                    className="p-4 border-4 border-double hover:border-solid transition"
                    style={{
                      backgroundColor: site.color,
                      borderColor: '#000',
                      color: '#000',
                    }}
                  >
                    <div className="text-4xl mb-2">{site.icon}</div>
                    <div className="font-bold">{site.name}</div>
                    <div className="text-xs">{site.description}</div>
                  </button>
                ))}
              </div>

              <div className="text-center text-xs text-[#666] border-t-2 pt-4 mt-8">
                <p>💾 Best viewed in Netscape Navigator 4.0</p>
                <p>🕐 Last updated: 1997</p>
                <p>🔨 UNDER CONSTRUCTION 🔨</p>
                <div className="mt-2 text-2xl animate-pulse">⚙️ ⚙️ ⚙️</div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={handleBack}
                className="px-4 py-2 bg-[#000080] text-white font-bold hover:bg-[#0000ff]"
              >
                ← Back to Home
              </button>

              <div className="bg-yellow-200 border-4 border-yellow-500 p-4">
                <h2 className="text-2xl font-bold mb-2">{currentSite.name}</h2>
                <p className="mb-4">{currentSite.description}</p>

                <div className="space-y-2 text-sm">
                  <p>
                    🎮{' '}
                    <button
                      onClick={() => setOpenGame('dice')}
                      className="text-blue-600 underline hover:text-red-600 cursor-pointer"
                    >
                      Dice Roller Game
                    </button>
                  </p>
                  <p>
                    🧠{' '}
                    <button
                      onClick={() => setOpenGame('memory')}
                      className="text-blue-600 underline hover:text-red-600 cursor-pointer"
                    >
                      Memory Puzzle
                    </button>
                  </p>
                  <p>
                    🎯{' '}
                    <button
                      onClick={() => setOpenGame('puzzle')}
                      className="text-blue-600 underline hover:text-red-600 cursor-pointer"
                    >
                      Slider Game
                    </button>
                  </p>
                  <p>
                    💬 <a href="#" className="text-blue-600 underline hover:text-red-600">Chat Bot</a>
                  </p>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-xs text-[#666]">⭐ TOTALLY NOT SPYWARE ⭐</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="bg-[#c0c0c0] px-2 py-1 border-t-2 border-[#ffffff] text-xs flex justify-between">
          <span>Ready</span>
          <span>Document Done</span>
        </div>
      </div>

      {/* Mini-Games */}
      {openGame === 'dice' && <DiceRoller onClose={() => setOpenGame(null)} />}
      {openGame === 'memory' && <MemoryGame onClose={() => setOpenGame(null)} />}
      {openGame === 'puzzle' && <PuzzleGame onClose={() => setOpenGame(null)} />}
    </div>
  );
};

export default BrowserWindow;
