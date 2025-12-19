// IMPLEMENTATION_GUIDE.md - Step-by-step implementation guide

# Winterlake VTT - Immersive Features Implementation Guide

## ✅ Phase 1: Asset Management System (READY TO BUILD)

### Status: Foundation Complete
- [x] Constants defined (`constants-immersive.ts`)
- [x] Type interfaces created (`types-immersive.ts`)
- [x] Firebase service implemented (`assetService.ts`)
- [x] React hook created (`useAssetLibrary.ts`)
- [x] UI component scaffolded (`AssetLibrary.tsx`)
- [x] Dependencies added to package.json

### Next: Integration into DMPanelPage

**To do**:
1. Add `<AssetLibrary>` component to DM panel sidebar
2. Implement drag-drop handlers in DM panel
3. Connect upload events to game state
4. Test upload/download with Firebase Storage

---

## 📋 Phase 2: Theater/Narration Mode (Ready for Design)

### What We Need:
```tsx
// TheaterViewer.tsx - Full-screen immersive view for players
- Background image (fade transitions)
- Centered narrative text (typewriter effect)
- Character portraits (left/center/right positioning)
- Skip button (for DM to advance)
- Background music auto-fade

// TheaterTextBox.tsx - Text rendering with effects
- Typewriter animation
- Text shadow for readability
- Auto-advance timer option
- Choice buttons (for branching)

// TheaterControls.tsx - DM controls
- Play/Pause narration
- Next scene button
- Speed adjustment
- Skip intro effect
```

### Figma/Design Reference:
```
┌─────────────────────────────────────────┐
│ [Background Image - Full Screen Fade]   │
│                                         │
│      [Left Sprite]  [Right Sprite]     │
│                                         │
│  [Narrative Text - Centered - Typewriter] │
│  "The dragon's breath fills the air..."│
│                                         │
│    [NEXT] [SKIP] [CONTROLS HIDDEN]     │
└─────────────────────────────────────────┘
```

---

## 🎮 Phase 3: Browser Mini-Games (Medium Priority)

### Satirical Browser Implementation:

**File Structure**:
```
components/
  BrowserWindow/
    ├── BrowserUI.tsx (toolbar + address bar)
    ├── BrowserContent.tsx (page renderer)
    └── BrowserPages/
        ├── CoolGamer.tsx (links to games)
        ├── FutureTechAI.tsx (NPC chat mock)
        ├── LocalNews.tsx (campaign updates)
        └── Arcade.tsx (mini-game hub)
```

**Key Features**:
- Retro MySpace 2000s aesthetic
- Comic Sans optional toggle 😄
- Garish colors, glitter GIFs, awful UI
- Whitelisted links only (security)
- Session storage (players see different content)

**Mini-Games to Create** (in priority order):
1. **Dice Roller** (3D physics dice)
2. **Memory Game** (flip cards)
3. **Simple Puzzle** (slider puzzle)
4. **Hacking Simulator** (existing component, enhance)
5. **Chat Bot** (fake AI NPC dialogue)

---

## 🎵 Phase 4: Audio System (High Priority)

### Layered Audio Architecture:

**Services to Create**:
```typescript
// audioService.ts
- playMusic(url, options)
- playAmbient(url, options)
- playSFX(url, options)
- crossfadeMusic(from, to, duration)
- adjustVolume(layer, volume)
- stopAll()
```

**Components**:
```tsx
// AudioMixerPanel.tsx
- Separate sliders for Music / Ambient / SFX
- Play/Pause buttons
- Volume meters
- Current track display

// MusicPlayer.tsx
- Now playing info
- Playlist queue
- Next/Previous buttons
- Loop/Random toggles
```

**Integration**:
- Auto-play music when scene changes
- Fade out old music, fade in new
- Loop ambient sounds (optional randomization)
- Sync audio state across all players

---

## 🗺️ Phase 5: Map/Scene Management

### Canvas-Based Rendering:

```tsx
// SceneRenderer.tsx
- HTML5 Canvas as main layer
- Multi-layer system:
  1. Background image
  2. Map/terrain
  3. Fog of War
  4. Tokens (draggable)
  5. Lighting overlays
  6. Effects (particles, etc)

// TokenLayer.tsx
- Draggable player tokens
- Right-click context menu
- Status effect badges (poison, stun, etc)
- HP/health bars

// FogOfWar.tsx
- Unexplored areas darker
- Reveal system (click to explore)
- Lighting affects vision
```

**DM Controls**:
- Brush tool (reveal/hide fog)
- Token placement
- Lighting editor
- Save/load scene

---

## 💬 Phase 6: Visual Novel Dialogue

### Dialogue Engine:

```tsx
// DialogueSystem.tsx
- Scene manager (tracks progress)
- Character sprite positioning
- Text rendering (typewriter)
- Choice system (branching)
- Auto-advance timer

// ChoiceButtons.tsx
- Styled like VN game
- Icon support
- Animate in sequentially
```

**Editor for DM**:
- Visual node editor (drag to connect scenes)
- Sprite/background picker
- Music selection
- Test playback
- Export as reusable script

---

## 🌍 Phase 7: Cycle/Weather System

### UI Components:

```tsx
// TimeOfDayWidget.tsx
- Visual clock showing hour
- Day/night indicator (sun/moon icon)
- Shows "Dawn", "Day", "Dusk", "Night"

// WeatherPanel.tsx
- Dropdown selector
- Visual preview
- Affects background filters
- Triggers particle effects

// SeasonToggle.tsx
- Spring/Summer/Fall/Winter buttons
- Changes color palette
- Affects music selection
```

**Visual Effects**:
- CSS filters for color/brightness
- Particle system for weather (rain, snow)
- Smooth transitions between states
- Synchronized across all players

---

## 📦 Build Order (Recommended)

### Week 1-2: Asset Library (MVP Complete)
```bash
1. Integrate AssetLibrary into DMPanelPage
2. Test upload/download
3. Fix any Firestore schema issues
4. Add keyboard shortcut (Ctrl+U = upload)
```

### Week 3-4: Theater Mode Basics
```bash
1. Build TheaterViewer component
2. Add typewriter text effect
3. Implement fade transitions
4. Test with sample data
```

### Week 5: Mini-Games (Just Dice Roller)
```bash
1. Create BrowserWindow UI
2. Build Dice Roller game
3. Whitelist system
4. Test iframe security
```

### Week 6-7: Audio System
```bash
1. Integrate Tone.js
2. Build AudioMixerPanel
3. Implement music crossfade
4. Test ambient loops
```

### Week 8+: Advanced Features
```bash
1. Map/Scene management
2. Dialogue system
3. Fog of War
4. Advanced effects
```

---

## Testing Checklist

### Asset Library
- [ ] Upload single file
- [ ] Upload multiple files
- [ ] Drag asset from library
- [ ] Delete asset
- [ ] Star/unstar asset
- [ ] Search finds asset
- [ ] File size validation works
- [ ] Storage path correct in Firestore

### Theater Mode
- [ ] Scene loads background image
- [ ] Text appears with typewriter effect
- [ ] Next button advances scene
- [ ] Fade transition is smooth
- [ ] Works on mobile (responsive)
- [ ] Text is readable on all backgrounds

### Audio
- [ ] Music plays on scene load
- [ ] Crossfade is smooth (1-2s)
- [ ] Volume sliders work
- [ ] Ambient loop plays continuously
- [ ] SFX don't interrupt music
- [ ] Mute button works

### Browser/Mini-Games
- [ ] Browser opens in window
- [ ] Navigation bar works
- [ ] Mini-game loads in iframe
- [ ] Only whitelisted URLs work
- [ ] Dice roller generates random results
- [ ] Mini-game doesn't break VTT

---

## Deployment Considerations

### Firebase Setup:
```bash
1. Enable Cloud Storage in Firebase Console
2. Set up storage rules (DMsonly upload, public read)
3. Configure CORS for CDN
4. Set up Firestore indexes for asset queries
```

### Performance:
- Lazy load audio (don't buffer all at once)
- Compress images before upload
- Cache frequently used assets
- Use WebWorkers for canvas rendering (if needed)

### Security:
- Whitelist iframe domains strictly
- Sanitize HTML in browser (prevent XSS)
- Validate file types on both client and backend
- Use HTTPS for all asset URLs

---

## Notes for Future Dev Sessions

**Architecture Decisions Made**:
1. ✅ Asset storage in Firebase Cloud Storage (scalable)
2. ✅ Metadata in Firestore (queryable, indexed)
3. ✅ Drag-drop with react-dnd (battle-tested library)
4. ✅ Tone.js for audio (powerful, easy API)
5. ✅ Zustand for state (simpler than Context for immersive features)

**What We Avoided**:
- ❌ No P2P audio (complexity, bandwidth)
- ❌ No custom video player (use native HTML5)
- ❌ No heavy 3D engine (PixiJS sufficient for effects)
- ❌ No WebGL for now (CSS filters + particles = good enough)

**Quick Wins to Add Later**:
- [ ] Keyboard shortcuts (Ctrl+P = Theater, Ctrl+M = Audio)
- [ ] Preset templates (DnD campaign, Horror, High Fantasy)
- [ ] Asset packs (download pre-made asset collections)
- [ ] Macro system (save recurring commands)
- [ ] Streaming support (export theater view for Twitch)

---

**Last Updated**: 2025-12-19
**Status**: Foundation Ready → Ready for Asset Library Integration
