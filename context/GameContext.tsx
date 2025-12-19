import {
  createContext,
  useReducer,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
  type FC,
} from 'react';

// --- Firestore Sanitize: remove undefined, fix NaN/Infinity, normalize arrays/optional fields ---
import { Timestamp } from 'firebase/firestore';

function isPlainObject(v: any): v is Record<string, any> {
  return Object.prototype.toString.call(v) === '[object Object]';
}

function sanitizeForFirestore(input: any): any {
  if (input === null) return null;
  if (input === undefined) return undefined; // caller removes undefined keys at parent level
  if (typeof input === 'number' && (!Number.isFinite(input) || Number.isNaN(input))) return null;
  if (input instanceof Date) return Timestamp.fromDate(input);

  if (Array.isArray(input)) {
    return input
      .filter((x) => x !== undefined)
      .map((x) => sanitizeForFirestore(x));
  }

  if (isPlainObject(input)) {
    // Special: normalize GameState shapes we know
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(input)) {
      if (v === undefined) continue; // Firestore não aceita undefined
      let s = sanitizeForFirestore(v);
      // Normalizações específicas
      if (k === 'locations' && Array.isArray(s)) {
        s = s.map((loc: any) => ({
          ...loc,
          // rumores/ações vazios viram array vazio
          rumors: Array.isArray(loc?.rumors) ? loc.rumors : [],
          actions: Array.isArray(loc?.actions) ? loc.actions : [],
        }));
      }
      if (k === 'inventory' && Array.isArray(s)) {
        s = s.map((it: any) => {
          const { image, ...rest } = it || {};
          // remover image undefined
          return image === undefined ? rest : { image, ...rest };
        });
      }
      out[k] = s;
    }
    return out;
  }

  return input;
}

function stripUndefined(obj: any): any {
  if (!isPlainObject(obj)) return obj;
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    out[k] = v;
  }
  return out;
}
// --- end sanitize ---


import {
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDb } from '../services/firebase';
import { INITIAL_GAME_STATE } from '../constants';
import {
  type GameState,
  type GameAction,
  type Player,
  type Location,
  type World,
  type ChatMessage,
  type DisplayAsset,
} from '../types';

export interface Settings {
  sfxVolume: number;
  ambientVolume: number;
  language: 'en' | 'pt';
}

interface FirestoreGameDocument {
  players?: Player[];
  locations?: Location[];
  world?: World;
  displayAsset?: DisplayAsset | null;
  chatMessages?: ChatMessage[];
  dmPasswordHash?: string;
  name?: string;
  inviteCode?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

interface GameContextProps {
  state: GameState;
  dispatch: Dispatch<GameAction>;
  currentGameId: string | null;
  joinGame: (gameId: string) => Promise<void>;
  leaveGame: () => void;
  createGame: (payload: { gameId: string; password: string; name?: string }) => Promise<void>;
  isDmAuthenticated: boolean;
  loginDm: (payload: { gameId: string; password: string }) => Promise<void>;
  logout: () => void;
  dmInviteCode: string | null;
  isLoadingGame: boolean;
  gameError: string | null;
  lastSyncError: string | null;
  settings: Settings;
  setSettings: Dispatch<SetStateAction<Settings>>;
  windowStack: string[];
  bringToFront: (windowId: string) => void;
}

export const GameContext = createContext<GameContextProps | undefined>(undefined);

const GAME_ID_STORAGE_KEY = 'winterlake-game-id';
const PLAYER_ID_STORAGE_KEY = 'winterlake-active-player';
const SETTINGS_STORAGE_KEY = 'winterlake-settings';

const hashPassword = async (value: string): Promise<string> => {
  if (!value) return '';
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(value);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  return value;
};

const getStoredValue = (key: string): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const setStoredValue = (key: string, value: string | null) => {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors in environments where localStorage is unavailable.
  }
};

const loadSettings = (): Settings => {
  try {
    const raw = getStoredValue(SETTINGS_STORAGE_KEY);
    if (!raw) return { sfxVolume: 0.5, ambientVolume: 0.7, language: 'pt' };
    const parsed = JSON.parse(raw);
    return { sfxVolume: 0.5, ambientVolume: 0.7, language: 'pt', ...parsed };
  } catch {
    return { sfxVolume: 0.5, ambientVolume: 0.7, language: 'pt' };
  }
};

const initialGameId = (): string | null => {
  const fromStorage = getStoredValue(GAME_ID_STORAGE_KEY);
  if (fromStorage) return fromStorage;
  return import.meta.env.VITE_DEFAULT_GAME_ID ?? null;
};

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'SET_STATE':
      return action.payload;
    case 'UPDATE_PLAYER':
      return {
        ...state,
        players: state.players.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'MOVE_PLAYER':
      return {
        ...state,
        players: state.players.map((p) =>
          p.id === action.payload.playerId ? { ...p, currentLocationId: action.payload.locationId } : p
        ),
      };
    case 'ADD_PLAYER':
      return {
        ...state,
        players: [...state.players, action.payload],
      };
    case 'DELETE_PLAYER':
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.payload.id),
        activePlayerId: state.activePlayerId === action.payload.id ? null : state.activePlayerId,
      };
    case 'SET_ACTIVE_PLAYER_ID':
      return {
        ...state,
        activePlayerId: action.payload.id,
      };
    case 'UPDATE_LOCATION':
      return {
        ...state,
        locations: state.locations.map((l) => (l.id === action.payload.id ? action.payload : l)),
      };
    case 'UPDATE_WORLD':
      return {
        ...state,
        world: { ...state.world, ...action.payload },
      };
    case 'SET_DISPLAY_ASSET':
      return {
        ...state,
        displayAsset: action.payload,
      };
    case 'SEND_MESSAGE': {
      const newChatMessages = [...state.chatMessages, action.payload].slice(-100);
      return {
        ...state,
        chatMessages: newChatMessages,
      };
    }
    case 'TOGGLE_WINDOW': {
      const { windowId } = action.payload;
      const isOpen = state.openWindows.includes(windowId);
      if (isOpen) {
        return {
          ...state,
          openWindows: state.openWindows.filter((id) => id !== windowId),
          minimizedWindows: state.minimizedWindows.filter((id) => id !== windowId),
        };
      }
      return {
        ...state,
        openWindows: [...state.openWindows, windowId],
        minimizedWindows: state.minimizedWindows.filter((id) => id !== windowId),
      };
    }
    case 'TOGGLE_MINIMIZE_WINDOW': {
      const { windowId } = action.payload;
      if (!state.openWindows.includes(windowId)) return state;
      const isMinimized = state.minimizedWindows.includes(windowId);
      return {
        ...state,
        minimizedWindows: isMinimized
          ? state.minimizedWindows.filter((id) => id !== windowId)
          : [...state.minimizedWindows, windowId],
      };
    }
    default:
      return state;
  }
};

const buildSharedPayload = (state: GameState) => ({
  players: state.players,
  locations: state.locations,
  world: state.world,
  displayAsset: state.displayAsset ?? null,
  chatMessages: state.chatMessages.slice(-100),
});

const shouldSyncAction = (action: GameAction): boolean => {
  switch (action.type) {
    case 'SET_STATE':
    case 'UPDATE_PLAYER':
    case 'MOVE_PLAYER':
    case 'ADD_PLAYER':
    case 'DELETE_PLAYER':
    case 'UPDATE_LOCATION':
    case 'UPDATE_WORLD':
    case 'SET_DISPLAY_ASSET':
    case 'SEND_MESSAGE':
      return true;
    default:
      return false;
  }
};

export const GameProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [state, baseDispatch] = useReducer(gameReducer, INITIAL_GAME_STATE);
  const stateRef = useRef<GameState>(state);

  const [isDmAuthenticated, setIsDmAuthenticated] = useState(false);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [windowStack, setWindowStack] = useState<string[]>([]);

  const [currentGameId, setCurrentGameId] = useState<string | null>(initialGameId);
  const [isLoadingGame, setIsLoadingGame] = useState(false);
  const [gameError, setGameError] = useState<string | null>(null);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [dmInviteCode, setDmInviteCode] = useState<string | null>(null);

  const unsubscribeRef = useRef<Unsubscribe | null>(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (state.activePlayerId) {
      setStoredValue(PLAYER_ID_STORAGE_KEY, state.activePlayerId);
    } else {
      setStoredValue(PLAYER_ID_STORAGE_KEY, null);
    }
  }, [state.activePlayerId]);

  useEffect(() => {
    const stored = getStoredValue(PLAYER_ID_STORAGE_KEY);
    if (stored) {
      baseDispatch({ type: 'SET_ACTIVE_PLAYER_ID', payload: { id: stored } });
    }
  }, []);

  useEffect(() => {
    try {
      setStoredValue(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    if (currentGameId) {
      setStoredValue(GAME_ID_STORAGE_KEY, currentGameId);
    } else {
      setStoredValue(GAME_ID_STORAGE_KEY, null);
    }
  }, [currentGameId]);

  useEffect(() => {
    unsubscribeRef.current?.();
    unsubscribeRef.current = null;
    hasLoadedRef.current = false;
    setDmInviteCode(null);

    if (!currentGameId) {
      const previous = stateRef.current;
      baseDispatch({
        type: 'SET_STATE',
        payload: {
          ...INITIAL_GAME_STATE,
          activePlayerId: previous.activePlayerId,
          openWindows: previous.openWindows,
          minimizedWindows: previous.minimizedWindows,
        },
      });
      return;
    }

    setIsLoadingGame(true);
    setGameError(null);

    const db = getDb();
    const gameRef = doc(db, 'games', currentGameId);
    unsubscribeRef.current = onSnapshot(
      gameRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setGameError('Jogo não encontrado. O DM precisa criar esta mesa.');
          setIsLoadingGame(false);
          hasLoadedRef.current = false;
          setDmInviteCode(null);
          return;
        }

        const data = snapshot.data() as FirestoreGameDocument;
        hasLoadedRef.current = true;
        setDmInviteCode(data.inviteCode ?? currentGameId);
        setIsLoadingGame(false);
        setGameError(null);

        const mergedState: GameState = {
          ...stateRef.current,
          players: data.players ?? [],
          locations: data.locations ?? INITIAL_GAME_STATE.locations,
          world: data.world ?? INITIAL_GAME_STATE.world,
          displayAsset: data.displayAsset ?? null,
          chatMessages: (data.chatMessages ?? []).slice(-100),
        };

        baseDispatch({ type: 'SET_STATE', payload: mergedState });
      },
      (error) => {
        setGameError(error.message);
        setIsLoadingGame(false);
      }
    );

    return () => {
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
      hasLoadedRef.current = false;
    };
  }, [currentGameId]);

  useEffect(() => {
    if (!isDmAuthenticated || !state.world.isTimeFlowing) return;

    const timer = setInterval(() => {
      const [hours, minutes, seconds] = stateRef.current.world.time.split(':').map(Number);

      let newSeconds = seconds + 1;
      let newMinutes = minutes;
      let newHours = hours;
      let newDay = stateRef.current.world.day;

      if (newSeconds >= 60) {
        newSeconds = 0;
        newMinutes += 1;
      }
      if (newMinutes >= 60) {
        newMinutes = 0;
        newHours += 1;
      }
      if (newHours >= 24) {
        newHours = 0;
        newDay += 1;
      }

      const newTime = `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}:${String(newSeconds).padStart(2, '0')}`;
      const nextState = {
        ...stateRef.current,
        world: { ...stateRef.current.world, time: newTime, day: newDay },
      };

      baseDispatch({
        type: 'UPDATE_WORLD',
        payload: { time: newTime, day: newDay },
      });

      if (currentGameId && hasLoadedRef.current) {
        void updateDoc(doc(getDb(), 'games', currentGameId), {
          world: nextState.world,
          updatedAt: serverTimestamp(),
        }).catch((error) => setLastSyncError(error.message));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isDmAuthenticated, state.world.isTimeFlowing, currentGameId]);

  const syncSharedState = useCallback(async (action: GameAction, nextState: GameState) => {
    if (!currentGameId || !hasLoadedRef.current) return;

    try {
      const db = getDb();
      const gameRef = doc(db, 'games', currentGameId);

      switch (action.type) {
        case 'SET_STATE':
          await setDoc(
            gameRef,
            {
              ...stripUndefined(sanitizeForFirestore(buildSharedPayload(nextState))),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
          break;
        case 'UPDATE_PLAYER':
        case 'MOVE_PLAYER':
        case 'ADD_PLAYER':
        case 'DELETE_PLAYER':
          await updateDoc(gameRef, { players: sanitizeForFirestore(nextState.players),
            updatedAt: serverTimestamp(),
          });
          break;
        case 'UPDATE_LOCATION':
          await updateDoc(gameRef, {
            locations: nextState.locations,
            updatedAt: serverTimestamp(),
          });
          break;
        case 'UPDATE_WORLD':
          await updateDoc(gameRef, {
            world: nextState.world,
            updatedAt: serverTimestamp(),
          });
          break;
        case 'SET_DISPLAY_ASSET':
          await updateDoc(gameRef, {
            displayAsset: nextState.displayAsset ?? null,
            updatedAt: serverTimestamp(),
          });
          break;
        case 'SEND_MESSAGE':
          await updateDoc(gameRef, {
            chatMessages: sanitizeForFirestore(nextState.chatMessages.slice(-100)),
            updatedAt: serverTimestamp(),
          });
          break;
        default:
          break;
      }

      setLastSyncError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLastSyncError(message);
    }
  }, [currentGameId]);

  const dispatch = useCallback<Dispatch<GameAction>>(
    (action) => {
      const prevState = stateRef.current;
      const nextState = gameReducer(prevState, action);
      baseDispatch(action);

      if (shouldSyncAction(action)) {
        void syncSharedState(action, nextState);
      }
    },
    [syncSharedState]
  );

  const joinGame = useCallback(async (gameId: string) => {
    const trimmedId = gameId.trim();
    if (!trimmedId) throw new Error('Informe um código de jogo válido.');

    const db = getDb();
    const gameRef = doc(db, 'games', trimmedId);
    const snapshot = await getDoc(gameRef);
    if (!snapshot.exists()) {
      throw new Error('Jogo não encontrado. Informe o código correto ou peça ao DM para criar.');
    }

    setCurrentGameId(trimmedId);
    setIsDmAuthenticated(false);
  }, []);

  const leaveGame = useCallback(() => {
    setCurrentGameId(null);
    setIsDmAuthenticated(false);
    setDmInviteCode(null);
    baseDispatch({
      type: 'SET_STATE',
      payload: {
        ...INITIAL_GAME_STATE,
        activePlayerId: null,
        openWindows: stateRef.current.openWindows,
        minimizedWindows: stateRef.current.minimizedWindows,
      },
    });
  }, []);

  const createGame = useCallback(
    async ({ gameId, password, name }: { gameId: string; password: string; name?: string }) => {
      const trimmedId = gameId.trim();
      if (!trimmedId) throw new Error('Informe um código de jogo.');
      if (!password) throw new Error('Defina uma senha para o DM.');
      
      const gameIdRegex = /^[a-zA-Z0-9-]{3,30}$/;
      if (!gameIdRegex.test(trimmedId)) {
        throw new Error('Código do jogo deve ter 3-30 caracteres (letras, números e hífen).');
      }

      const db = getDb();
      const gameRef = doc(db, 'games', trimmedId);
      const existing = await getDoc(gameRef);
      if (existing.exists()) {
        throw new Error('Já existe um jogo com esse código. Escolha outro código único.');
      }

      const hashedPassword = await hashPassword(password);
      const payload = {
        ...buildSharedPayload(INITIAL_GAME_STATE),
        dmPasswordHash: hashedPassword,
        name: name ?? 'Mesa Winterlake',
        inviteCode: trimmedId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(gameRef, stripUndefined(sanitizeForFirestore(payload)));

      hasLoadedRef.current = true;
      baseDispatch({
        type: 'SET_STATE',
        payload: {
          ...INITIAL_GAME_STATE,
          openWindows: stateRef.current.openWindows,
          minimizedWindows: stateRef.current.minimizedWindows,
          activePlayerId: null,
        },
      });
      setCurrentGameId(trimmedId);
      setDmInviteCode(trimmedId);
      setIsDmAuthenticated(true);
      setLastSyncError(null);
    },
    []
  );

  const loginDm = useCallback(
    async ({ gameId, password }: { gameId: string; password: string }) => {
      const trimmedId = gameId.trim();
      if (!trimmedId) throw new Error('Informe o código do jogo.');
      if (!password) throw new Error('Informe a senha do DM.');

      const db = getDb();
      const gameRef = doc(db, 'games', trimmedId);
      const snapshot = await getDoc(gameRef);
      if (!snapshot.exists()) {
        throw new Error('Jogo não encontrado. Crie-o primeiro.');
      }

      const data = snapshot.data() as FirestoreGameDocument;
      const hashedInput = await hashPassword(password);

      if (data.dmPasswordHash && data.dmPasswordHash !== hashedInput) {
        throw new Error('Senha do DM incorreta.');
      }

      if (!data.dmPasswordHash) {
        await updateDoc(gameRef, {
          dmPasswordHash: hashedInput,
          updatedAt: serverTimestamp(),
        });
      }

      setCurrentGameId(trimmedId);
      setDmInviteCode(data.inviteCode ?? trimmedId);
      setIsDmAuthenticated(true);
    },
    []
  );

  const logout = useCallback(() => {
    setIsDmAuthenticated(false);
    setCurrentGameId(null);
    setDmInviteCode(null);
  }, []);

  const bringToFront = useCallback((windowId: string) => {
    setWindowStack((prevStack) => {
      const filtered = prevStack.filter((id) => id !== windowId);
      filtered.push(windowId);
      return filtered;
    });
  }, []);

  const value: GameContextProps = {
    state,
    dispatch,
    currentGameId,
    joinGame,
    leaveGame,
    createGame,
    isDmAuthenticated,
    loginDm,
    logout,
    dmInviteCode,
    isLoadingGame,
    gameError,
    lastSyncError,
    settings,
    setSettings,
    windowStack,
    bringToFront,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};
