
import {
  type FC,
  useState,
  useEffect,
  useMemo,
  type FormEvent,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import { Player, Location, World, InventoryItem, GameState, ChatMessage } from '../types';
import PixelatedContainer from '../components/PixelatedContainer';
import ImageUpload from '../components/ImageUpload';
import AssetLibrary from '../components/AssetLibrary';
import SceneCanvas from '../components/MapCanvas/SceneCanvas';
import DialogueEditor from '../components/DialogueSystem/DialogueEditor';
import CycleWeatherPanel from '../components/AtmosphereControl/CycleWeatherPanel';
import BrowserWindow from '../components/BrowserWindow/BrowserWindow';

const DMPanelPage: FC = () => {
  const { state, dispatch, logout, dmInviteCode, currentGameId, lastSyncError } = useGame();
  const navigate = useNavigate();

  // Helper function for deep cloning (more efficient than JSON.parse/stringify)
  const deepClone = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    if (obj instanceof Object) {
      const cloned: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = deepClone(obj[key]);
        }
      }
      return cloned;
    }
  };

  const [draftState, setDraftState] = useState<GameState>(() => JSON.parse(JSON.stringify(state)));
  const [showSavePopup, setShowSavePopup] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatRecipient, setChatRecipient] = useState('ALL');
  const [openLocationId, setOpenLocationId] = useState<string | null>(null);
  const [locationSearch, setLocationSearch] = useState('');
  const [inviteCopied, setInviteCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'manage' | 'scene' | 'dialogue' | 'weather' | 'browser' | 'assets'>('manage');
  const [showBrowser, setShowBrowser] = useState(false);

  const shareLink = useMemo(() => {
    if (!dmInviteCode) return '';
    if (typeof window === 'undefined') return '';
    const base = `${window.location.origin}${window.location.pathname}#/character-select?mesa=`;
    return `${base}${encodeURIComponent(dmInviteCode)}`;
  }, [dmInviteCode]);

  useEffect(() => {
    if (!inviteCopied) return;
    const timer = setTimeout(() => setInviteCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [inviteCopied]);

  useEffect(() => {
    // Only update draft from global state if not dirty, to avoid overwriting user edits.
    // Time is an exception, we want it to update live.
    const isCurrentlyDirty = JSON.stringify(state) !== JSON.stringify(draftState);
    if (!isCurrentlyDirty) {
        setDraftState(JSON.parse(JSON.stringify(state)));
    } else {
        // Just update time
        setDraftState(prev => ({...prev, world: {...prev.world, time: state.world.time, day: state.world.day }}));
    }
  }, [state]);

  const isDirty = useMemo(() => {
    // Create copies and nullify time-related fields to prevent flicker
    const stateCopy = JSON.parse(JSON.stringify(state));
    const draftCopy = JSON.parse(JSON.stringify(draftState));
    
    if (stateCopy.world) {
        stateCopy.world.time = null;
        stateCopy.world.day = null;
    }
    if (draftCopy.world) {
        draftCopy.world.time = null;
        draftCopy.world.day = null;
    }
    
    return JSON.stringify(stateCopy) !== JSON.stringify(draftCopy);
  }, [state, draftState]);

  const handleSave = () => {
    dispatch({ type: 'SET_STATE', payload: draftState });
    setShowSavePopup(true);
    setTimeout(() => setShowSavePopup(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/dm');
  };
  
  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (chatInput.trim() === '') return;
    const newMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        sender: 'DM',
        recipient: chatRecipient,
        message: chatInput,
        timestamp: Date.now(),
    };
    dispatch({ type: 'SEND_MESSAGE', payload: newMessage });
    setChatInput('');
  };

  const handleFieldChange = (setter: Dispatch<SetStateAction<GameState>>, path: string, value: any) => {
    setter(prevState => {
      const keys = path.split('.');
      const newState = deepClone(prevState);
      let current: any = newState;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newState;
    });
  };
  
  const handleMovePlayer = (playerId: string, locationId: string) => {
    // We dispatch this immediately for responsiveness in the DM panel
    dispatch({ type: 'MOVE_PLAYER', payload: { playerId, locationId } });
    // And also update the draft state
    handleFieldChange(setDraftState, `players.${draftState.players.findIndex(p => p.id === playerId)}.currentLocationId`, locationId);
  }

  const handleTimeChange = (part: 'hour' | 'minute' | 'second', value: string) => {
    const numValue = parseInt(value, 10);
    const [hour, minute, second] = draftState.world.time.split(':').map(Number);

    let newHour = hour;
    let newMinute = minute;
    let newSecond = second;

    if (part === 'hour') {
        newHour = isNaN(numValue) ? 0 : Math.max(0, Math.min(23, numValue));
    } else if (part === 'minute') {
        newMinute = isNaN(numValue) ? 0 : Math.max(0, Math.min(59, numValue));
    } else {
        newSecond = isNaN(numValue) ? 0 : Math.max(0, Math.min(59, numValue));
    }
    
    const newTime = `${String(newHour).padStart(2, '0')}:${String(newMinute).padStart(2, '0')}:${String(newSecond).padStart(2, '0')}`;
    handleFieldChange(setDraftState, 'world.time', newTime);
  };

  const filteredLocations = useMemo(() => {
    return draftState.locations.filter(loc =>
      loc.name.toLowerCase().includes(locationSearch.toLowerCase())
    );
  }, [draftState.locations, locationSearch]);

  const handleAssetUpload = (base64: string) => {
    setDraftState(prevState => ({
        ...prevState,
        displayAsset: base64 ? { url: base64, id: Date.now().toString() } : null,
    }));
  };

  const handleHideAsset = () => {
    setDraftState(prevState => ({ ...prevState, displayAsset: null }));
  }

  const handleCopyInvite = async () => {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      setInviteCopied(true);
    } catch {
      window.prompt('Copie o link da mesa:', shareLink);
    }
  };

  const [currentHour, currentMinute, currentSecond] = draftState.world.time.split(':');

  return (
    <div className="bg-[#00171f] min-h-screen text-[#e4d5b7] p-4 sm:p-8 text-xl flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <h1 className="text-4xl">DM Control Panel</h1>
        <div className="flex space-x-4">
          <Link to="/game" className="bg-[#003459] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#004a80] transition-colors">Player View</Link>
          <button onClick={handleLogout} className="bg-[#c84c4c] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-red-700 transition-colors">Logout</button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {[
          { id: 'manage', label: '⚙️ Manage', icon: '⚙️' },
          { id: 'assets', label: '📦 Assets', icon: '📦' },
          { id: 'scene', label: '🗺️ Scene', icon: '🗺️' },
          { id: 'dialogue', label: '📝 Dialogue', icon: '📝' },
          { id: 'weather', label: '🌍 Atmosphere', icon: '🌍' },
          { id: 'browser', label: '🕹️ Browser', icon: '🕹️' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 whitespace-nowrap border-2 font-bold transition ${
              activeTab === tab.id
                ? 'bg-[#e94560] border-[#e94560] text-white'
                : 'bg-[#0f3460] border-[#00171f] text-[#7ea8d8] hover:border-[#e94560]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex gap-4">
        {/* MANAGE TAB */}
        {activeTab === 'manage' && (
          <>
            <div className="flex-shrink-0 w-80 max-h-full overflow-y-auto">
              <AssetLibrary 
                campaignId={currentGameId}
                onAssetSelected={(asset) => {
                  console.log('Asset selected:', asset);
                }}
                onAssetDragStart={(asset, event) => {
                  console.log('Dragging asset:', asset);
                  event.dataTransfer.setData('asset', JSON.stringify(asset));
                }}
              />
            </div>

            <div className="flex-1 overflow-auto p-4 max-w-7xl mx-auto w-full">
              <PixelatedContainer title="Mesa & Sincronização" className="mb-8" contentClassName="text-[#00171f] space-y-3">
          <p>
            <span className="font-semibold">Código da mesa:</span>{' '}
            <span className="uppercase">{currentGameId ?? '—'}</span>
          </p>

          {dmInviteCode && shareLink && (
            <div>
              <p className="font-semibold">Convite para jogadores:</p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-2">
                <code className="flex-1 bg-[#d1c2a4] border-2 border-[#00171f] p-2 break-all text-base">
                  {shareLink}
                </code>
                <button
                  onClick={handleCopyInvite}
                  className="bg-[#003459] text-white px-4 py-2 border-2 border-[#00171f] hover:bg-[#004a80] transition-colors sm:w-auto w-full"
                >
                  {inviteCopied ? 'Copiado!' : 'Copiar link'}
                </button>
              </div>
            </div>
          )}

          {inviteCopied && (
            <p className="text-[#0f5132] bg-[#d1e7dd] border-2 border-[#0f5132] px-3 py-2">
              Link copiado para a área de transferência!
            </p>
          )}

          {lastSyncError ? (
            <p className="text-[#7a1b1b] bg-[#f8d7da] border-2 border-[#7a1b1b] px-3 py-2">
              Falha ao sincronizar com o banco de dados: {lastSyncError}
            </p>
          ) : (
            <p className="text-[#0f5132] bg-[#d1e7dd] border-2 border-[#0f5132] px-3 py-2">
              Sincronizado em tempo real com todos os jogadores.
            </p>
          )}
        </PixelatedContainer>

        <PixelatedContainer title="World State" className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
                <label>Time:</label>
                <div className="flex items-center gap-2">
                    <input type="number" value={currentHour} onChange={e => handleTimeChange('hour', e.target.value)} className="w-16 bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 text-center" />
                    <span>:</span>
                    <input type="number" value={currentMinute} onChange={e => handleTimeChange('minute', e.target.value)} className="w-16 bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 text-center" />
                     <span>:</span>
                    <input type="number" value={currentSecond} onChange={e => handleTimeChange('second', e.target.value)} className="w-16 bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 text-center" />
                </div>
                 <label className="flex items-center gap-2 cursor-pointer mt-2">
                    <input type="checkbox" checked={draftState.world.isTimeFlowing} onChange={e => handleFieldChange(setDraftState, 'world.isTimeFlowing', e.target.checked)} className="w-5 h-5"/>
                    <span>Time Flowing (Real-time)</span>
                </label>
            </div>
            <div>
              <label className="block mb-1">Day:</label>
              <input type="number" value={draftState.world.day} onChange={e => handleFieldChange(setDraftState, 'world.day', Number(e.target.value))} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]" />
            </div>
            <div>
              <label className="block mb-1">Weather:</label>
              <input type="text" value={draftState.world.weather} onChange={e => handleFieldChange(setDraftState, 'world.weather', e.target.value)} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]" />
            </div>
            <div className="lg:col-span-3">
                <label className="block mb-1">Main Map Image:</label>
                <ImageUpload onUpload={(url) => handleFieldChange(setDraftState, 'world.mainMapUrl', url)} currentImage={draftState.world.mainMapUrl} />
            </div>
          </div>
        </PixelatedContainer>
        
        <PixelatedContainer title="Chat" className="mb-8">
            <div className="h-64 bg-[#00171f] p-2 border-2 border-[#00171f] mb-2 overflow-y-auto flex flex-col-reverse">
                <div className="space-y-1 pr-2">
                {[...state.chatMessages].reverse().map(msg => {
                    const recipientPlayer = state.players.find(p => p.id === msg.recipient);
                    const recipientName = recipientPlayer ? recipientPlayer.name : 'ALL';
                    return (
                        <p key={msg.id} className="text-base break-words">
                            <span className="opacity-75">[{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]</span>
                            <span className="font-bold text-cyan-300"> {msg.sender}</span>
                            {msg.recipient !== 'ALL' && <span className="text-pink-400 italic"> (to {recipientName})</span>}
                            : <span className="text-white">{msg.message}</span>
                        </p>
                    );
                })}
                </div>
            </div>
            <form onSubmit={handleChatSubmit} className="flex gap-2">
                <select value={chatRecipient} onChange={e => setChatRecipient(e.target.value)} className="bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 focus:outline-none">
                    <option value="ALL">To: All Players</option>
                    {state.players.map(p => (
                        <option key={p.id} value={p.id}>To: {p.name}</option>
                    ))}
                </select>
                <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} maxLength={500} className="flex-grow bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 focus:outline-none" placeholder="Type a message..." />
                <button type="submit" className="bg-[#003459] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#004a80]">Send</button>
            </form>
        </PixelatedContainer>

        <PixelatedContainer title="Players" className="mb-8">
            {draftState.players.map((p, pIndex) => (
                <div key={p.id} className="mb-6 last:mb-0 border-t-4 border-gray-600 first:border-t-0 pt-4 first:pt-0">
                    <h3 className="text-2xl mb-4">{p.name}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        <input type="text" value={p.name} onChange={e => handleFieldChange(setDraftState, `players.${pIndex}.name`, e.target.value)} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 focus:outline-none" placeholder="Name" />
                        <div className="grid grid-cols-2 gap-4">
                            <input type="number" value={p.hp} onChange={e => handleFieldChange(setDraftState, `players.${pIndex}.hp`, Number(e.target.value))} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2" placeholder="HP" />
                            <input type="number" value={p.maxHp} onChange={e => handleFieldChange(setDraftState, `players.${pIndex}.maxHp`, Number(e.target.value))} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2" placeholder="Max HP" />
                        </div>
                        <ImageUpload onUpload={base64 => handleFieldChange(setDraftState, `players.${pIndex}.avatar`, base64)} currentImage={p.avatar} />
                        <select value={p.currentLocationId} onChange={e => handleMovePlayer(p.id, e.target.value)} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2">
                            {draftState.locations.map(loc => <option key={loc.id} value={loc.id}>{loc.name}</option>)}
                        </select>
                    </div>
                    <div className="mt-6">
                        <h4 className="text-2xl mb-2">Inventory</h4>
                        <div className="space-y-3 max-h-64 overflow-y-auto pr-2 scrollbar-hide">
                            {p.inventory.map((item) => (
                                <div key={item.id} className="flex items-center gap-4">
                                    <input type="text" placeholder="Item Name" value={item.name} onChange={e => handleFieldChange(setDraftState, `players.${pIndex}.inventory.${p.inventory.findIndex(i => i.id === item.id)}.name`, e.target.value)} className="flex-grow bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2" />
                                    <ImageUpload onUpload={base64 => handleFieldChange(setDraftState, `players.${pIndex}.inventory.${p.inventory.findIndex(i => i.id === item.id)}.image`, base64)} currentImage={item.image} small/>
                                    <button onClick={() => {
                                        const newInventory = p.inventory.filter((i) => i.id !== item.id);
                                        handleFieldChange(setDraftState, `players.${pIndex}.inventory`, newInventory);
                                    }} className="bg-[#c84c4c] text-white px-3 py-2 text-2xl border-2 border-[#00171f] hover:bg-red-700">X</button>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => {
                            const newInventory = [...p.inventory, { id: `item-${Date.now()}`, name: 'New Item', image: '' }];
                            handleFieldChange(setDraftState, `players.${pIndex}.inventory`, newInventory);
                        }} className="mt-4 w-full bg-[#003459] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#004a80]">Add Item</button>
                    </div>
                </div>
            ))}
        </PixelatedContainer>

        <PixelatedContainer title="Display Asset (Visual Novel Style)" className="mb-8">
            <p className="mb-4">Show an image (character, document, etc.) to all players.</p>
            <div className="flex gap-4 items-center">
                <div className="flex-grow">
                    <ImageUpload onUpload={handleAssetUpload} currentImage={draftState.displayAsset?.url} />
                </div>
                <button onClick={handleHideAsset} className="bg-[#6c757d] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#5a6268]">Hide Asset</button>
            </div>
        </PixelatedContainer>

        <PixelatedContainer title="Locations" className="mb-8">
            <input
                type="text"
                placeholder="Search locations..."
                value={locationSearch}
                onChange={e => setLocationSearch(e.target.value)}
                className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 mb-4"
            />
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
                {filteredLocations.map((location) => {
                    const originalIndex = draftState.locations.findIndex(l => l.id === location.id);
                    if (originalIndex === -1) return null;
                    const isOpen = openLocationId === location.id;

                    return (
                    <div key={location.id} className="bg-[#003459] border-4 border-[#00171f]">
                        <button onClick={() => setOpenLocationId(isOpen ? null : location.id)} className="w-full text-left p-2 hover:bg-[#004a80] flex justify-between items-center">
                            <h3 className="text-xl">{location.name}</h3>
                            <span>{isOpen ? '−' : '+'}</span>
                        </button>
                        {isOpen && (
                            <div className="p-4 border-t-4 border-[#00171f] space-y-4">
                                <div className="flex gap-4 flex-wrap">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={location.isLocked} onChange={e => handleFieldChange(setDraftState, `locations.${originalIndex}.isLocked`, e.target.checked)} className="w-5 h-5"/>
                                        <span>Is Locked 🔒</span>
                                    </label>
                                     <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={location.hackingEnabled} onChange={e => handleFieldChange(setDraftState, `locations.${originalIndex}.hackingEnabled`, e.target.checked)} className="w-5 h-5"/>
                                        <span>Hacking Enabled 💻</span>
                                    </label>
                                </div>
                                <ImageUpload onUpload={base64 => handleFieldChange(setDraftState, `locations.${originalIndex}.imageDay`, base64)} currentImage={location.imageDay} label="Location Image (Day):" />
                                <ImageUpload onUpload={base64 => handleFieldChange(setDraftState, `locations.${originalIndex}.imageNight`, base64)} currentImage={location.imageNight} label="Location Image (Night):" />
                                <div className="space-y-2">
                                    <div>
                                        <label>Áudio ambiente (YouTube/MP3):</label>
                                        <div className="flex gap-2 mt-1">
                                            <input
                                                type="text"
                                                value={location.audio}
                                                onChange={(e) => handleFieldChange(setDraftState, `locations.${originalIndex}.audio`, e.target.value)}
                                                className="flex-1 bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2"
                                            />
                                            {location.audio && (
                                                <a
                                                    href={location.audio}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="bg-[#003459] text-white px-4 py-2 border-2 border-[#00171f] hover:bg-[#004a80] transition-colors"
                                                >
                                                    Abrir
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label>Título do áudio:</label>
                                        <input
                                            type="text"
                                            value={location.audioTitle ?? ''}
                                            placeholder="Ex.: Retro Diner Ambience"
                                            onChange={(e) => handleFieldChange(setDraftState, `locations.${originalIndex}.audioTitle`, e.target.value)}
                                            className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label>Rumors (one per line):</label>
                                    <textarea value={location.rumors.join('\n')} onChange={e => handleFieldChange(setDraftState, `locations.${originalIndex}.rumors`, e.target.value.split('\n'))} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 h-20"/>
                                </div>
                                <div>
                                    <label>Actions (one per line):</label>
                                    <textarea value={location.actions.join('\n')} onChange={e => handleFieldChange(setDraftState, `locations.${originalIndex}.actions`, e.target.value.split('\n'))} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 h-20"/>
                                </div>
                            </div>
                        )}
                    </div>
                )})}
            </div>
        </PixelatedContainer>

      </div>
      </div>
      
      {showSavePopup && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <PixelatedContainer className="!bg-[#28a745] !border-white">
            <div className="px-8 py-2 text-2xl text-white">Changes Saved!</div>
          </PixelatedContainer>
        </div>
      )}

      {isDirty && (
        <div className="fixed bottom-8 right-8 z-40">
          <button onClick={handleSave} className="bg-[#28a745] text-white p-4 text-2xl border-4 border-white hover:bg-[#218838] transition-colors animate-pulse">Apply Changes</button>
        </div>
      )}
    </div>
  );
};

export default DMPanelPage;
