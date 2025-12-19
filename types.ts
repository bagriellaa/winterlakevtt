
export interface InventoryItem {
  id: string;
  name: string;
  image?: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  backstory: string;
  hp: number;
  maxHp: number;
  inventory: InventoryItem[];
  currentLocationId: string;
}

export interface Location {
  id:string;
  name: string;
  imageDay: string;
  imageNight: string;
  audio: string;
  audioTitle?: string;
  rumors: string[];
  actions: string[];
  isLocked: boolean;
  hackingEnabled: boolean;
}

export interface World {
  time: string; // "HH:MM:SS"
  day: number;
  weather: string;
  mainMapUrl: string;
  isTimeFlowing: boolean;
}

export interface DisplayAsset {
  id: string; // A unique ID, e.g., a timestamp, to help React detect changes
  url: string;
}

export interface ChatMessage {
  id: string;
  sender: string; // 'DM' or player name
  recipient: string; // 'ALL' or a specific player ID for whispers
  message: string;
  timestamp: number;
}

export type WindowType = 
  | 'player-hud' 
  | 'actions-panel' 
  | 'minimap-panel' 
  | 'chat-window' 
  | 'image-viewer'
  | 'hacking-terminal'
  | 'main-map-viewer'
  | 'volume-mixer';

// FIX: Added missing MinigameId type used by MinigameWindow.tsx
export type MinigameId = 
  | 'lockpick'
  | 'password'
  | 'wires'
  | 'lightsout'
  | 'termo';

export interface GameState {
  players: Player[];
  locations: Location[];
  world: World;
  displayAsset: DisplayAsset | null;
  activePlayerId: string | null;
  chatMessages: ChatMessage[];
  openWindows: WindowType[];
  minimizedWindows: WindowType[];
}

export type GameAction =
  | { type: 'SET_STATE'; payload: GameState }
  | { type: 'UPDATE_PLAYER'; payload: Player }
  | { type: 'MOVE_PLAYER'; payload: { playerId: string; locationId: string } }
  | { type: 'ADD_PLAYER'; payload: Player }
  | { type: 'DELETE_PLAYER'; payload: { id: string } }
  | { type: 'SET_ACTIVE_PLAYER_ID'; payload: { id: string | null } }
  | { type: 'UPDATE_LOCATION'; payload: Location }
  | { type: 'UPDATE_WORLD'; payload: Partial<World> }
  | { type: 'SET_DISPLAY_ASSET'; payload: DisplayAsset | null }
  | { type: 'SEND_MESSAGE'; payload: ChatMessage }
  | { type: 'TOGGLE_WINDOW'; payload: { windowId: WindowType } }
  | { type: 'TOGGLE_MINIMIZE_WINDOW'; payload: { windowId: WindowType } };
