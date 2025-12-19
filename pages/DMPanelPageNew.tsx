import {
  type FC,
  useState,
  useEffect,
  useMemo,
  type FormEvent,
} from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import { GameState, ChatMessage } from '../types';
import PixelatedContainer from '../components/PixelatedContainer';
import ImageUpload from '../components/ImageUpload';
import AssetLibrary from '../components/AssetLibrary';
import SceneCanvas from '../components/MapCanvas/SceneCanvas';
import DialogueEditor from '../components/DialogueSystem/DialogueEditor';
import CycleWeatherPanel from '../components/AtmosphereControl/CycleWeatherPanel';
import BrowserWindow from '../components/BrowserWindow/BrowserWindow';

type TabType = 'manage' | 'scene' | 'dialogue' | 'weather' | 'browser' | 'assets';

const DMPanelPageNew: FC = () => {
  const { state, dispatch, logout, dmInviteCode, currentGameId, lastSyncError } = useGame();
  const navigate = useNavigate();

  // State management
  const [draftState, setDraftState] = useState<GameState>(() => JSON.parse(JSON.stringify(state)));
  const [showSavePopup, setShowSavePopup] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatRecipient, setChatRecipient] = useState('ALL');
  const [activeTab, setActiveTab] = useState<TabType>('manage');
  const [inviteCopied, setInviteCopied] = useState(false);

  const shareLink = useMemo(() => {
    if (!dmInviteCode) return '';
    if (typeof window === 'undefined') return '';
    const base = `${window.location.origin}${window.location.pathname}#/character-select?mesa=`;
    return `${base}${encodeURIComponent(dmInviteCode)}`;
  }, [dmInviteCode]);

  // Auto-hide copied notification
  useEffect(() => {
    if (!inviteCopied) return;
    const timer = setTimeout(() => setInviteCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [inviteCopied]);

  // Handle dirty state
  const isDirty = useMemo(() => {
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

  // Handlers
  const handleSave = () => {
    dispatch({ type: 'SET_STATE', payload: draftState });
    setShowSavePopup(true);
    setTimeout(() => setShowSavePopup(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/dm');
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setInviteCopied(true);
    } catch {
      window.prompt('Copy invite link:', shareLink);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'DM',
      recipient: chatRecipient,
      message: chatInput,
      timestamp: Date.now(),
    };

    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: newMessage });
    setChatInput('');
  };

  // Tab configuration
  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'manage', label: '⚙️ Manage', icon: '⚙️' },
    { id: 'assets', label: '📦 Assets', icon: '📦' },
    { id: 'scene', label: '🗺️ Scene', icon: '🗺️' },
    { id: 'dialogue', label: '📝 Dialogue', icon: '📝' },
    { id: 'weather', label: '🌍 Atmosphere', icon: '🌍' },
    { id: 'browser', label: '🕹️ Browser', icon: '🕹️' },
  ];

  return (
    <div className="bg-[#00171f] min-h-screen text-[#e4d5b7] p-4 sm:p-8 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-4xl font-bold">🎮 DM Control Panel 🎮</h1>
        <div className="flex space-x-4">
          <Link
            to="/game"
            className="bg-[#003459] text-white px-4 py-2 text-lg border-2 border-[#00171f] hover:bg-[#004a80] transition-colors"
          >
            👁️ Player View
          </Link>
          <button
            onClick={handleLogout}
            className="bg-[#c84c4c] text-white px-4 py-2 text-lg border-2 border-[#00171f] hover:bg-red-700 transition-colors"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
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
      <div className="flex-1 overflow-hidden">
        {/* MANAGE TAB */}
        {activeTab === 'manage' && (
          <div className="flex gap-4 h-full overflow-hidden">
            {/* Asset Sidebar */}
            <div className="flex-shrink-0 w-80 bg-[#0f3460] border-2 border-[#e94560] rounded overflow-y-auto">
              <AssetLibrary
                campaignId={currentGameId}
                onAssetSelected={(asset) => console.log('Asset:', asset)}
                onAssetDragStart={(asset, event) => {
                  event.dataTransfer.setData('asset', JSON.stringify(asset));
                }}
              />
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
              <PixelatedContainer title="🎯 Mesa & Sincronização" className="mb-6" contentClassName="text-[#00171f] space-y-3">
                <p>
                  <span className="font-semibold">Game ID:</span> <span className="uppercase">{currentGameId ?? '—'}</span>
                </p>

                {dmInviteCode && shareLink && (
                  <div>
                    <p className="font-semibold mb-2">Player Invite Link:</p>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <code className="flex-1 bg-[#d1c2a4] border-2 border-[#00171f] p-2 break-all text-sm">
                        {shareLink}
                      </code>
                      <button
                        onClick={handleCopyInvite}
                        className="bg-[#003459] text-white px-4 py-2 border-2 border-[#00171f] hover:bg-[#004a80]"
                      >
                        {inviteCopied ? '✓ Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                )}

                {lastSyncError ? (
                  <p className="text-red-600 bg-red-100 border-2 border-red-600 px-3 py-2">
                    ❌ Sync Error: {lastSyncError}
                  </p>
                ) : (
                  <p className="text-green-600 bg-green-100 border-2 border-green-600 px-3 py-2">
                    ✓ Synced with all players in real-time
                  </p>
                )}
              </PixelatedContainer>

              <PixelatedContainer title="💬 Chat" className="mb-6" contentClassName="text-[#00171f]">
                <div className="h-48 bg-[#00171f] p-2 border-2 border-[#00171f] mb-3 overflow-y-auto flex flex-col-reverse">
                  <div className="space-y-1 pr-2">
                    {[...state.chatMessages].reverse().map((msg) => (
                      <p key={msg.id} className="text-xs break-words">
                        <span className="opacity-75">[{new Date(msg.timestamp).toLocaleTimeString()}]</span>
                        <span className="font-bold text-cyan-300"> {msg.sender}</span>
                        <span className="text-white">: {msg.message}</span>
                      </p>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleChatSubmit} className="flex gap-2">
                  <select
                    value={chatRecipient}
                    onChange={(e) => setChatRecipient(e.target.value)}
                    className="bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2"
                  >
                    <option value="ALL">To: All</option>
                    {state.players.map((p) => (
                      <option key={p.id} value={p.id}>
                        To: {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    maxLength={500}
                    className="flex-grow bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2"
                    placeholder="Type message..."
                  />
                  <button type="submit" className="bg-[#003459] text-white px-4 py-2 border-2 border-[#00171f] hover:bg-[#004a80]">
                    Send
                  </button>
                </form>
              </PixelatedContainer>
            </div>
          </div>
        )}

        {/* SCENE TAB */}
        {activeTab === 'scene' && (
          <div className="h-full bg-[#0f3460] border-2 border-[#e94560] rounded overflow-hidden">
            <SceneCanvas onClose={() => setActiveTab('manage')} />
          </div>
        )}

        {/* DIALOGUE TAB */}
        {activeTab === 'dialogue' && (
          <div className="h-full bg-[#0f3460] border-2 border-[#e94560] rounded overflow-hidden">
            <DialogueEditor onClose={() => setActiveTab('manage')} />
          </div>
        )}

        {/* WEATHER TAB */}
        {activeTab === 'weather' && (
          <div className="h-full bg-[#0f3460] border-2 border-[#e94560] rounded overflow-hidden">
            <CycleWeatherPanel onClose={() => setActiveTab('manage')} />
          </div>
        )}

        {/* BROWSER TAB */}
        {activeTab === 'browser' && (
          <div className="h-full flex items-center justify-center">
            <BrowserWindow onClose={() => setActiveTab('manage')} onSiteSelect={() => {}} sites={[]} />
          </div>
        )}

        {/* ASSETS TAB */}
        {activeTab === 'assets' && (
          <div className="h-full bg-[#0f3460] border-2 border-[#e94560] rounded overflow-hidden">
            <AssetLibrary
              campaignId={currentGameId}
              onAssetSelected={(asset) => console.log('Asset:', asset)}
              onAssetDragStart={(asset, event) => {
                event.dataTransfer.setData('asset', JSON.stringify(asset));
              }}
            />
          </div>
        )}
      </div>

      {/* Save Popup */}
      {showSavePopup && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <PixelatedContainer className="!bg-[#28a745] !border-white">
            <div className="px-8 py-2 text-xl text-white font-bold">✓ Changes Saved!</div>
          </PixelatedContainer>
        </div>
      )}

      {/* Apply Changes Button */}
      {isDirty && (
        <div className="fixed bottom-8 right-8 z-40">
          <button
            onClick={handleSave}
            className="bg-[#28a745] text-white px-6 py-3 text-lg border-4 border-white hover:bg-[#218838] transition-colors animate-pulse font-bold"
          >
            💾 Apply Changes
          </button>
        </div>
      )}
    </div>
  );
};

export default DMPanelPageNew;
