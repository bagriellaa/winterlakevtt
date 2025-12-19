// types-immersive.ts - Extended types for immersive VTT features

export interface CampaignAsset {
  id: string;
  campaignId: string;
  name: string;
  type: 'map' | 'image' | 'music' | 'sfx' | 'document' | 'sprite' | 'background';
  category: string; // "battle-maps", "character-art", "ambient", etc
  url: string;
  thumbnail?: string;
  metadata: {
    size: number;
    uploadedAt: number;
    uploadedBy: string;
    duration?: number; // for audio
    dimensions?: { width: number; height: number }; // for images
    tags: string[];
  };
  starred: boolean;
}

export interface Scene {
  id: string;
  campaignId: string;
  name: string;
  backgroundImage?: string;
  backgroundMusic?: string;
  tokens: Token[];
  lighting: LightSource[];
  fogOfWar: FogArea[];
  linkedDialogue?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Token {
  id: string;
  name: string;
  type: 'player' | 'npc' | 'monster' | 'object';
  x: number;
  y: number;
  size: number;
  image: string;
  properties: {
    hp?: number;
    maxHp?: number;
    status?: string[];
    rotation?: number;
    opacity?: number;
  };
}

export interface LightSource {
  id: string;
  x: number;
  y: number;
  radius: number;
  intensity: number;
  color: string;
  type: 'point' | 'directional' | 'area';
}

export interface FogArea {
  id: string;
  type: 'polygon' | 'circle' | 'rectangle';
  coordinates: Array<{ x: number; y: number }>;
  revealed: boolean;
}

export interface CycleState {
  timeOfDay: 'dawn' | 'day' | 'dusk' | 'night';
  season: 'spring' | 'summer' | 'fall' | 'winter';
  weather: 'clear' | 'rain' | 'snow' | 'fog' | 'storm';
  inGameDate: string; // YYYY-MM-DD
  inGameTime: string; // HH:MM
}

export interface AudioState {
  currentMusic?: string;
  musicVolume: number;
  musicLooping: boolean;
  ambientLoop?: string;
  ambientVolume: number;
  sfxVolume: number;
  isMuted: boolean;
}

export interface TheaterCommand {
  id: string;
  gameId: string;
  type:
    | 'setText'
    | 'setBackground'
    | 'setCharacter'
    | 'playSound'
    | 'effect'
    | 'wait'
    | 'choice'
    | 'fadeOut'
    | 'fadeIn';
  payload: Record<string, any>;
  timestamp: number;
  duration?: number; // for timed commands
}

export interface TheaterScene {
  id: string;
  name: string;
  backgroundImage?: string;
  backgroundMusic?: string;
  commands: TheaterCommand[];
  characters: CharacterDefinition[];
}

export interface CharacterDefinition {
  id: string;
  name: string;
  spriteUrl: string;
  position: 'left' | 'center' | 'right';
  emotions: {
    [key: string]: string; // emotion -> sprite URL
  };
}

export interface MinigameURL {
  id: string;
  campaignId: string;
  name: string;
  url: string; // HTTPS only
  category: 'puzzle' | 'game' | 'interactive' | 'tool';
  enabled: boolean;
  displayName: string;
  icon?: string;
  whitelistedDomains?: string[];
  createdAt: number;
}

export interface DialogueScript {
  id: string;
  campaignId: string;
  name: string;
  scenes: DialogueScene[];
}

export interface DialogueScene {
  id: string;
  background?: string;
  music?: string;
  characters: DialogueCharacterPresence[];
  dialogue: DialogueLine[];
}

export interface DialogueCharacterPresence {
  characterId: string;
  position: 'left' | 'center' | 'right';
  sprite: string;
  emotion: 'happy' | 'sad' | 'angry' | 'neutral' | 'shocked' | 'thinking';
  entrance: 'fade' | 'slide' | 'bounce' | 'none';
}

export interface DialogueLine {
  id: string;
  character: string;
  text: string;
  duration?: number; // auto-advance after ms
  textSpeed?: number; // chars per second
  choices?: DialogueChoice[];
  nextSceneId?: string;
  sfx?: string; // SFX to play during
}

export interface DialogueChoice {
  id: string;
  text: string;
  targetSceneId: string;
  icon?: string;
}

export interface BrowserSite {
  id: string;
  name: string;
  description: string;
  url: string;
  icon?: string;
  color: string;
  content: 'html' | 'minigame' | 'link';
  whitelisted: boolean;
}

export interface AssetLibraryState {
  selectedAsset: CampaignAsset | null;
  filter: {
    type?: string;
    category?: string;
    search?: string;
  };
  sortBy: 'name' | 'date' | 'starred';
  view: 'grid' | 'list';
}

export interface ImmersiveGameState {
  scenes: Scene[];
  assets: CampaignAsset[];
  theaterQueue: TheaterCommand[];
  cycleState: CycleState;
  audioState: AudioState;
  currentSceneId?: string;
  minigames: MinigameURL[];
  dialogueScripts: DialogueScript[];
}
