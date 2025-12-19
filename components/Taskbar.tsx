
import { type FC, useState, useRef, useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import { useClickSound } from '../hooks/useClickSound';
import { WindowType } from '../types';

const WINDOW_MAP: Record<WindowType, { name: string; icon: string }> = {
    'player-hud': { name: 'Player Status', icon: '👤' },
    'actions-panel': { name: 'Actions & Info', icon: '🗺️' },
    'minimap-panel': { name: 'World Info', icon: '🌍' },
    'chat-window': { name: 'Chat', icon: '💬' },
    'image-viewer': { name: 'Image Viewer', icon: '🖼️' },
    'hacking-terminal': { name: 'Hacking', icon: '💻' },
    'main-map-viewer': { name: 'Main Map', icon: '📍' },
    'volume-mixer': { name: 'Volume Mixer', icon: '🔊' },
};


const Taskbar: FC = () => {
  const { state, dispatch, bringToFront, settings, setSettings } = useGame();
  const { openWindows, minimizedWindows, world } = state;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMixerOpen, setIsMixerOpen] = useState(false);
  const playClickSound = useClickSound();
  const menuRef = useRef<HTMLDivElement>(null);
  const mixerRef = useRef<HTMLDivElement>(null);
  
  const player = state.players.find(p => p.id === state.activePlayerId);
  const location = state.locations.find(l => l.id === player?.currentLocationId);
  const isHackingEnabled = location?.hackingEnabled || false;

  const handleMenuClick = (windowId: WindowType) => {
    playClickSound();
    bringToFront(windowId);
    if (!openWindows.includes(windowId)) {
        dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId } });
    }
    if(minimizedWindows.includes(windowId)) {
        dispatch({ type: 'TOGGLE_MINIMIZE_WINDOW', payload: { windowId } });
    }
    setIsMenuOpen(false);
  }

  const handleTaskbarClick = (windowId: WindowType) => {
    playClickSound();
    bringToFront(windowId);
    dispatch({ type: 'TOGGLE_MINIMIZE_WINDOW', payload: { windowId } });
  }
  
  const handleVolumeClick = () => {
    playClickSound();
    setIsMixerOpen(prev => !prev);
  }

  const handleStartClick = () => {
    playClickSound();
    setIsMenuOpen(prev => !prev);
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (mixerRef.current && !mixerRef.current.contains(event.target as Node)) {
        setIsMixerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const menuItems: WindowType[] = ['player-hud', 'actions-panel', 'minimap-panel', 'chat-window'];
  if (isHackingEnabled) {
    menuItems.push('hacking-terminal');
  }

  const displayTime = world.time.slice(0, 5);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#e4d5b7] border-t-4 border-[#00171f] flex items-center px-2 z-40 text-2xl text-[#00171f]">
      <div ref={menuRef} className="relative">
        {isMenuOpen && (
          <div className="absolute bottom-full left-0 mb-1 w-64 bg-[#e4d5b7] border-4 border-[#00171f] p-1">
            <div className="bg-[#e4d5b7] border-4 border-[#00171f] p-2 space-y-1">
                {menuItems.map(windowId => (
                    <button key={windowId} onClick={() => handleMenuClick(windowId)} className="w-full text-left p-2 hover:bg-[#d1c2a4] flex items-center gap-2">
                        <span>{WINDOW_MAP[windowId]?.icon || '<?>'}</span>
                        <span>{WINDOW_MAP[windowId]?.name || 'Unknown'}</span>
                    </button>
                ))}
            </div>
          </div>
        )}
        <button
          onClick={handleStartClick}
          className="bg-[#003459] text-white px-4 py-1 border-2 border-[#00171f] hover:bg-[#004a80] flex items-center gap-2"
        >
          <span>❖</span>
          <span>Start</span>
        </button>
      </div>

      <div className="h-full border-l-2 border-[#00171f] ml-2 mr-2"></div>

      <div className="flex-grow flex items-center gap-2 overflow-x-auto scrollbar-hide">
        {openWindows.map(windowId => {
            if (!WINDOW_MAP[windowId]) return null;
            return (
                 <button 
                    key={windowId}
                    onClick={() => handleTaskbarClick(windowId)}
                    className={`h-10 px-3 border-2 border-[#00171f] flex items-center gap-2 transition-colors ${minimizedWindows.includes(windowId) ? 'bg-[#a1947a]' : 'bg-[#d1c2a4] shadow-inner'}`}
                 >
                    <span>{WINDOW_MAP[windowId].icon}</span>
                    <span className="hidden sm:inline">{WINDOW_MAP[windowId].name}</span>
                 </button>
            )
        })}
      </div>

      <div className="flex items-center gap-4 flex-shrink-0">
        <div ref={mixerRef} className="relative">
            {isMixerOpen && (
                <div className="absolute bottom-full right-0 mb-1 w-64 bg-[#e4d5b7] border-4 border-[#00171f] p-4">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-lg">Effects: {Math.round(settings.sfxVolume * 100)}%</label>
                            <input type="range" min="0" max="1" step="0.01" value={settings.sfxVolume} onChange={(e) => setSettings(s => ({...s, sfxVolume: parseFloat(e.target.value)}))} className="w-full"/>
                        </div>
                        <div>
                            <label className="block text-lg">Ambient: {Math.round(settings.ambientVolume * 100)}%</label>
                            <input type="range" min="0" max="1" step="0.01" value={settings.ambientVolume} onChange={(e) => setSettings(s => ({...s, ambientVolume: parseFloat(e.target.value)}))} className="w-full"/>
                        </div>
                    </div>
                </div>
            )}
            <button onClick={handleVolumeClick} className="hover:bg-[#d1c2a4] p-1">
                {settings.sfxVolume === 0 && settings.ambientVolume === 0 ? '🔇' : '🔊'}
            </button>
        </div>
        <div className="font-mono text-xl">{displayTime}</div>
      </div>
    </div>
  );
};

export default Taskbar;
