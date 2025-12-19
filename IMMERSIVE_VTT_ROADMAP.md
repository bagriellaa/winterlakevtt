# Winterlake VTT - Imersive Roadmap
## Visual Novel + Foundry VTT Hybrid Experience

### 🎬 Core Philosophy
**"Imersão pura com vibes visual novel"**
- Focus: Narration & atmosphere over mechanics
- Inspiration: Foundry VTT (flexibility), FableWare (aesthetics), Alchemy RPG (immersion), Visual Novels (UX)
- DM stays at the table with immersive desktop experience
- Players get theater/cinema mode view

---

## Phase 1: DM Desktop Experience (MVP)

### 1.1 Immersive DM Panel Redesign
**Current State**: Basic React panel with windows
**Target**: Floating, draggable, highly customizable desktop environment

**Features to Add**:
- [x] Multiple draggable windows (existing)
- [ ] **Asset Library Sidebar**: Categories (Maps, Images, Music, PDFs, SFX)
- [ ] **Drag-Drop from Sidebar**: Into main view
- [ ] **Quick Access Bar**: Favorites, recent assets, pinned scenes
- [ ] **Visual Theme**: Dark gothic/fantasy aesthetic + visual novel UI elements
- [ ] **Floating Toolbar**: Time controls, audio mixer, effects, quick actions

**File Structure**:
```
components/
  DMPanel/
    ├── AssetLibrary.tsx (sidebar with categorized assets)
    ├── AssetGrid.tsx (visual grid of draggable assets)
    ├── QuickAccessBar.tsx (favorites + recent + pinned)
    ├── TimeControlWidget.tsx (day/night cycle, weather)
    ├── AudioMixerWidget.tsx (background music, SFX, ambient)
    ├── EffectsPanel.tsx (screen effects, overlays)
```

### 1.2 Drag-Drop System for DM
**Target**: Drag maps, images, music into scene - like Foundry's layer system

**Features**:
- [ ] Layering system (Background → Map → Objects → Overlay)
- [ ] Asset preview on hover
- [ ] Multi-select with Ctrl+Click
- [ ] Right-click context menu (duplicate, delete, layer up/down)
- [ ] Snap to grid optional toggle
- [ ] Layer opacity/blend mode adjustment

---

## Phase 2: Asset Management Backend

### 2.1 Firebase Cloud Storage Integration
**Purpose**: Store maps, images, music, PDFs efficiently

**Structure**:
```
winterlake-storage/
  ├── campaigns/
  │   └── {campaignId}/
  │       ├── maps/
  │       ├── images/
  │       ├── music/
  │       ├── sfx/
  │       └── documents/
```

**Firestore Schema**:
```typescript
interface CampaignAsset {
  id: string;
  campaignId: string;
  name: string;
  type: 'map' | 'image' | 'music' | 'sfx' | 'document';
  category: string; // "battle-maps", "character-art", "ambient", etc
  url: string; // Cloud Storage URL
  thumbnail?: string;
  metadata: {
    size: number;
    uploadedAt: timestamp;
    uploadedBy: string;
    duration?: number; // for audio
    dimensions?: { width, height }; // for images
  };
  tags: string[];
  starred: boolean;
}
```

**DM Panel Features**:
- [ ] Upload button with file browser (drag-drop or select)
- [ ] Progress bar for uploads
- [ ] Asset library with search/filter
- [ ] Bulk import (zip files with auto-organization)
- [ ] Quick delete/rename
- [ ] Star favorites for quick access

### 2.2 Services Layer
```typescript
// services/assetService.ts
uploadAsset(file, campaignId, type): Promise<CampaignAsset>
deleteAsset(assetId): Promise<void>
listAssets(campaignId, type?, category?): Promise<CampaignAsset[]>
updateAssetMetadata(assetId, metadata): Promise<void>

// services/sceneService.ts
createScene(campaignId, data): Promise<Scene>
updateScene(sceneId, data): Promise<void>
loadScene(sceneId): Promise<Scene>
```

---

## Phase 3: Theater/Narration Mode for Players

### 3.1 Cinema View (Full Immersion)
**Concept**: When DM activates "Theater Mode", players see:
- Full-screen image (map or narrative art)
- Centered narrative text at bottom (visual novel style)
- Optional character portraits on sides
- Ambient music + SFX fading in/out
- NO HUD, NO UI except text

**Components**:
```
components/
  TheaterMode/
    ├── TheaterViewer.tsx (main full-screen view)
    ├── NarrativeText.tsx (typewriter effect, auto-scroll)
    ├── CharacterPortrait.tsx (sprite positioning)
    ├── TheaterControls.tsx (for DM: next, pause, adjust)
```

**Features**:
- [ ] Fade transitions between scenes
- [ ] Typewriter text effect (adjustable speed)
- [ ] Auto-advance after timer (optional)
- [ ] Character sprites with entrance/exit animations
- [ ] Layered backgrounds with parallax
- [ ] Overlay effects (vignette, blur, glitch for horror)

### 3.2 Firestore Theater Command System
```typescript
interface TheaterCommand {
  id: string;
  gameId: string;
  type: 'setText' | 'setBackground' | 'setCharacter' | 'playSound' | 'effect' | 'wait';
  payload: any;
  timestamp: number;
}
```

**DM sends commands** → **Players receive in sequence** → **Immersive narration unfolds**

---

## Phase 4: Satirical Browser + Mini-Games

### 4.1 In-Game Browser (MySpace 2000s Retro Vibes)
**Concept**: Players access an internet-like system within the game with:
- Garish MySpace-style UI (Comic Sans, glitter GIFs, awful colors)
- Fake websites (satirical portals)
- Admin-authorized links to actual mini-games

**Components**:
```
components/
  BrowserWindow/
    ├── BrowserUI.tsx (address bar, back/forward, favorites)
    ├── BrowserContent.tsx (displays page)
    ├── WebsitePortal.tsx (renders authorized HTML)
    ├── Taskbar.tsx (browser window, chat, status)
```

**Example Sites** (pre-built):
- `ᕕ( ᐛ )ᕗ CoolGamer.com` → Links to puzzle games
- `✨ FUTURE TECH ✨ AI Chat` → Links to NPC conversation system
- `🎮 The Arcade` → Links to mini-games
- `📰 Local News` → Story updates
- `💬 Chat Rooms` → Player-to-player direct messaging

### 4.2 Mini-Games Registry
**DM Admin Panel**:
- [ ] "Add Mini-Game" form with authorized HTML/URL
- [ ] Whitelist system (only approved URLs accessible)
- [ ] Preview before enabling
- [ ] Enable/disable per-game basis

**Mini-Game Types**:
1. **Puzzle Games** (sudoku, memory, escape room logic)
2. **Dice Roller** (stylized, 3D, physics)
3. **Card Games** (poker, uno, blackjack)
4. **Text Adventures** (parser-based, IF-style)
5. **Visual Novels** (embedded branching story)
6. **Hacking Simulator** (existing component, enhance)

```typescript
interface MinigameURL {
  id: string;
  campaignId: string;
  name: string;
  url: string; // HTTPS only, domain whitelisted
  category: 'puzzle' | 'game' | 'interactive' | 'tool';
  enabled: boolean;
  displayName: string;
  icon?: string;
}
```

---

## Phase 5: Ambient Audio System

### 5.1 Layered Audio Architecture
**Goal**: Cinema-quality soundscape management

**Layers**:
1. **Background Music** (loops, crossfade between tracks)
2. **Ambient Sounds** (bird songs, wind, rain - random, atmospheric)
3. **SFX** (discrete sounds - sword slash, spell cast, door open)
4. **Voice** (narrative text, NPC dialogue, optional TTS)

**Components**:
```
components/
  AudioMixer/
    ├── AudioMixerPanel.tsx (sliders for each layer)
    ├── MusicPlayer.tsx (current track, queue, next)
    ├── AmbientController.tsx (manage ambient loop)
    ├── SFXTrigger.tsx (quick buttons for common sounds)
```

**Services**:
```typescript
// services/audioService.ts
playMusic(trackUrl, options: {loop, fade, volume}): void
playAmbient(soundUrl, options: {loop, randomInterval, volume}): void
playSFX(soundUrl, options: {volume, delay}): void
crossfadeMusic(fromTrack, toTrack, duration): void
stopAll(): void
```

---

## Phase 6: Map/Scene Management with Fog of War

### 6.1 Canvas-Based Scene Renderer
**Concept**: Draw on canvas like Foundry
- [ ] Multi-layer system (background, map, tokens, overlay)
- [ ] Fog of war (unexplored areas stay hidden)
- [ ] Lighting system (torchlight, daylight, magical auras)
- [ ] Draggable tokens (player characters, NPCs, monsters)
- [ ] Right-click context menus

**Components**:
```
components/
  SceneCanvas/
    ├── SceneRenderer.tsx (main canvas)
    ├── FogOfWar.tsx (reveal system)
    ├── TokenLayer.tsx (draggable objects)
    ├── LightingSystem.tsx (light sources)
    ├── GridOverlay.tsx (optional grid)
    ├── SceneToolbar.tsx (tools: brush, eraser, light, etc)
```

**Features**:
- [ ] Real-time sync with players (all see same view)
- [ ] DM-only controls (draw fog, hide tokens)
- [ ] Token properties panel (name, HP, status effects)
- [ ] Measurement tool (distance calculation)
- [ ] Save/load scene states

---

## Phase 7: Visual Novel Text System

### 7.1 Dialogue Engine
**Concept**: Native VN-style dialogue with choices

**Components**:
```
components/
  VisualNovel/
    ├── DialogueBox.tsx (character name, text, choices)
    ├── CharacterSprite.tsx (PNG positioned, animate in/out)
    ├── ChoiceButtons.tsx (player decisions)
    ├── TextEffect.tsx (typewriter, fade, wobble)
    ├── BackgroundLayer.tsx (parallax, transitions)
    ├── DialougeSystem.tsx (state machine, branching logic)
```

**Script Format** (JSON-based):
```typescript
interface DialogueScript {
  scenes: DialogueScene[];
}

interface DialogueScene {
  id: string;
  background?: string; // image URL
  music?: string; // audio URL
  characters: {
    position: 'left' | 'center' | 'right';
    sprite: string; // image URL
    emotion: 'happy' | 'sad' | 'angry' | 'neutral';
  }[];
  dialogue: DialogueLine[];
}

interface DialogueLine {
  character: string;
  text: string;
  choices?: DialogueChoice[];
  nextSceneId?: string; // auto-advance
}

interface DialogueChoice {
  text: string;
  targetSceneId: string;
}
```

**DM Sequencer Panel**:
- [ ] Visual editor for dialogue flow
- [ ] Drag-to-link scenes
- [ ] Test playback
- [ ] Asset picker (sprites, backgrounds, music)

---

## Phase 8: Dynamic Cycle/Weather System

### 8.1 Time Control UI
**Concept**: Imersive time system affecting everything

**Components**:
```
components/
  CycleControl/
    ├── TimeOfDayWidget.tsx (visual clock, day/night indicator)
    ├── WeatherPanel.tsx (rain, snow, fog with visual effects)
    ├── SeasonToggle.tsx (spring, summer, fall, winter)
    ├── AtmosphereOverlay.tsx (applies CSS filters + particle effects)
```

**Features**:
- [ ] Real-time clock (synchronized across all players)
- [ ] Day-Night cycle affects background brightness/color
- [ ] Weather effects (particle system: rain, snow)
- [ ] Seasonal color palette shifts
- [ ] Affects ambient music (day music vs night music)
- [ ] Calendar system for tracking campaign date

**Visual Effects Library**:
```typescript
interface AtmosphereEffect {
  id: string;
  type: 'daylight' | 'sunset' | 'night' | 'rain' | 'snow' | 'fog';
  cssFilter?: string; // brightness, hue-rotate, saturation
  particles?: ParticleEffect;
  ambientColor?: string;
  musicOverride?: string;
}
```

---

## Implementation Priority

### Sprint 1 (Weeks 1-2): DM Desktop Prep
- [ ] Asset Library component (sidebar with categorized assets)
- [ ] Firebase Cloud Storage setup + assetService
- [ ] Upload UI in DMPanelPage
- [ ] Basic drag-drop for assets

### Sprint 2 (Weeks 3-4): Theater Mode Basics
- [ ] TheaterViewer component (full-screen layout)
- [ ] NarrativeText with typewriter effect
- [ ] Simple fade transitions
- [ ] Firestore Theater command queue

### Sprint 3 (Weeks 5-6): Browser Mini-Games
- [ ] BrowserWindow component (retro UI)
- [ ] Whitelist system in Firestore
- [ ] Mini-game registry in DM Panel
- [ ] 2-3 simple mini-games (dice roller, puzzle)

### Sprint 4 (Weeks 7-8): Audio System
- [ ] audioService implementation
- [ ] AudioMixerPanel
- [ ] Music crossfading
- [ ] Ambient sound layering

### Sprints 5+: Advanced Features (Fog of War, VN dialogue, advanced effects)

---

## Tech Stack Additions

```json
{
  "dependencies": {
    "react-dnd": "^16.0.0",
    "tone": "^14.8.0",
    "pixi.js": "^8.0.0",
    "framer-motion": "^11.0.0",
    "zustand": "^4.4.0",
    "html2canvas": "^1.4.0"
  }
}
```

- **react-dnd**: Professional drag-drop
- **Tone.js**: Advanced audio manipulation
- **PixiJS**: GPU-accelerated graphics for particles, effects
- **Framer Motion**: Smooth animations & transitions
- **Zustand**: Lightweight state (alternative to Context API)
- **html2canvas**: Screenshot capture for sharing scenes

---

## Design Inspiration References

### Immersive Elements (from Foundry/FableWare):
- Dark UI with glow accents
- Floating windows with transparency
- Grid snapping for precision
- Layer management
- Real-time collaboration

### Visual Novel Vibes:
- Large, readable text
- Character sprites with emotions
- Parallax backgrounds
- Choice buttons prominent
- Typewriter text effect
- Dramatic music + sound design

### Retro Browser (MySpace):
- Garish colors (neon pastels)
- Comic Sans fonts (optionally, for satire)
- Sparkle gifs / dividers
- "Under Construction" elements
- Fake web 1.0 navigation

---

## Firestore Schema Evolution

```typescript
// Existing schemas to enhance:
interface GameState {
  // ... existing fields
  scenes: Scene[];
  assets: CampaignAsset[];
  theaterQueue: TheaterCommand[];
  cycleState: CycleState;
  audioState: AudioState;
}

interface Scene {
  id: string;
  name: string;
  backgroundImage?: string;
  tokens: Token[]; // player markers, NPCs, monsters
  lighting: LightSource[];
  fogOfWar: FogArea[];
  linkedDialogue?: string; // reference to VN dialogue
}

interface CycleState {
  timeOfDay: 'dawn' | 'day' | 'dusk' | 'night';
  season: 'spring' | 'summer' | 'fall' | 'winter';
  weather: 'clear' | 'rain' | 'snow' | 'fog' | 'storm';
  inGameDate: string; // YYYY-MM-DD
}

interface AudioState {
  currentMusic?: string;
  musicVolume: number;
  ambientLoop?: string;
  ambientVolume: number;
  sfxVolume: number;
}
```

---

## Success Metrics

- ✅ DM never needs to leave the table (all controls at desktop)
- ✅ Players fully immersed in theater/cinema view
- ✅ Audio creates emotional atmosphere
- ✅ Mini-games feel integrated, not out-of-place
- ✅ Text reads like visual novel
- ✅ Drag-drop feels responsive and smooth (no lag)
- ✅ Easy for DM to prepare & execute scenes

---

## Next Steps

1. **Choose starting feature** from the priority list
2. **Create component structure** for chosen feature
3. **Wire to existing GameContext** (dispatch actions)
4. **Test with sample data** before full implementation
5. **Iterate based on UX feedback**

---

**Winterlake mantra**: *"Where imersion trumps mechanics, and every moment is a scene to remember."* 🎭✨
