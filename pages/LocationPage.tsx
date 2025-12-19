
import { type FC, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import PlayerHUD from '../components/PlayerHUD';
import AudioController from '../components/AudioController';
import DraggableWindow from '../components/DraggableWindow';
import ImageViewerWindow from '../components/ImageViewerWindow';
import ChatWindow from '../components/ChatWindow';
import Taskbar from '../components/Taskbar';
import DesktopIcon from '../components/DesktopIcon';
import HackingTerminalWindow from '../components/HackingTerminalWindow';
import { WindowType } from '../types';

const DEFAULT_BG = 'https://i.imgur.com/78XxycR.png';

const LocationPage: FC = () => {
  const { locationId } = useParams<{ locationId: string }>();
  const { state, dispatch, settings } = useGame();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'actions' | 'rumors' | 'inventory'>('actions');

  const { displayAsset, openWindows, minimizedWindows, world } = state;
  const location = state.locations.find((loc) => loc.id === locationId);
  const player = state.players.find(p => p.id === state.activePlayerId);

  useEffect(() => {
    if (displayAsset && !openWindows.includes('image-viewer')) {
        dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId: 'image-viewer' } });
    }
    if (!displayAsset && openWindows.includes('image-viewer')) {
        dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId: 'image-viewer' } });
    }
  }, [displayAsset, openWindows, dispatch]);


  if (!location || !player) {
    return (
      <div className="bg-[#00171f] min-h-screen flex items-center justify-center text-white text-4xl">
        Location or Player not found.
      </div>
    );
  }

  const handleExit = () => navigate('/game');

  const hour = parseInt(world.time.split(':')[0], 10);
  const isNight = hour >= 18 || hour < 6;
  const backgroundImage = (isNight ? location.imageNight : location.imageDay) || DEFAULT_BG;


  const renderTabContent = () => {
    switch(tab) {
      case 'actions':
        return location.actions.length > 0 && location.actions[0] !== '' ? (
          <ul>{location.actions.map((action, i) => <li key={i}>- {action}</li>)}</ul>
        ) : <p>No actions available here.</p>;
      case 'rumors':
        return location.rumors.length > 0 && location.rumors[0] !== '' ? (
           <ul>{location.rumors.map((rumor, i) => <li key={i}>- {rumor}</li>)}</ul>
        ) : <p>No rumors heard about this place.</p>;
      case 'inventory':
        return player.inventory.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {player.inventory.map((item, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-[#d1c2a4] border-2 border-[#00171f] p-1 flex items-center justify-center">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="max-w-full max-h-full object-contain"/>
                  ) : (
                    <span className="text-3xl">?</span>
                  )}
                </div>
                <p className="mt-1 text-sm break-all">{item.name}</p>
              </div>
            ))}
          </div>
        ) : <p>Inventory is empty.</p>;
      default:
        return null;
    }
  }
  
  const isWindowVisible = (id: WindowType) => openWindows.includes(id) && !minimizedWindows.includes(id);

  return (
    <div
      className="bg-cover bg-center h-screen w-screen text-white relative overflow-hidden transition-all duration-1000"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-10 pointer-events-none"></div>
      <AudioController audioUrl={location.audio} volume={settings.ambientVolume} />
      
      <DesktopIcon 
        icon="🗑️" 
        label="Exit" 
        onDoubleClick={handleExit} 
        initialPosition={{ x: 30, y: 30}}
      />
      
      {isWindowVisible('image-viewer') && displayAsset && (
          <ImageViewerWindow 
            src={displayAsset.url} 
            onClose={() => dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId: 'image-viewer' } })}
          />
      )}
      
      {isWindowVisible('player-hud') && (
        <DraggableWindow 
          title="Player Status" 
          windowId="player-hud" 
        >
          <div className="p-4"><PlayerHUD player={player} /></div>
        </DraggableWindow>
      )}

      {isWindowVisible('actions-panel') && (
        <DraggableWindow 
          title={location.name} 
          windowId="actions-panel" 
          initialSize={{ width: 500, height: 250 }}
        >
            <div className="text-[#00171f] h-full flex flex-grow">
                <div className="w-2/3 p-4 text-2xl overflow-y-auto scrollbar-hide">
                  {renderTabContent()}
                </div>
                <div className="w-1/3 bg-[#d1c2a4] p-4 text-xl border-l-4 border-[#00171f] overflow-y-auto scrollbar-hide">
                    <ul className="space-y-2">
                        <li className={`cursor-pointer ${tab === 'actions' ? 'font-bold' : 'hover:font-bold'}`} onClick={() => setTab('actions')}>Actions</li>
                        <li className={`cursor-pointer ${tab === 'rumors' ? 'font-bold' : 'hover:font-bold'}`} onClick={() => setTab('rumors')}>Rumors</li>
                        <li className={`cursor-pointer ${tab === 'inventory' ? 'font-bold' : 'hover:font-bold'}`} onClick={() => setTab('inventory')}>Inventory</li>
                    </ul>
                </div>
            </div>
        </DraggableWindow>
      )}

      {isWindowVisible('minimap-panel') && (
        <DraggableWindow 
          title="World Info" 
          windowId="minimap-panel" 
          initialSize={{ width: 300, height: 100 }}
        >
            <div className="p-4 text-xl text-center text-[#00171f] flex-grow flex items-center justify-center">
                <div>
                  <p>Day: {state.world.day} | {state.world.time}</p>
                  <p>Weather: {state.world.weather}</p>
                  {location.audioTitle && (
                    <p className="mt-2 text-base">Ambiente: {location.audioTitle}</p>
                  )}
                </div>
            </div>
        </DraggableWindow>
      )}
      
      {isWindowVisible('chat-window') && (
        <ChatWindow />
      )}
      
      {isWindowVisible('hacking-terminal') && (
        <HackingTerminalWindow />
      )}
     
      <Taskbar />
    </div>
  );
};

export default LocationPage;
