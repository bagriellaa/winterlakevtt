# 🧪 QUICK TEST CHECKLIST

## 🎮 How to Test Everything (5-10 minutes)

### 1. **Start the Server**
```bash
cd "c:\Users\Gibi\Documents\Projetão 2\winterlake-vtt"
npm run dev
# Opens on http://localhost:3001
```

### 2. **Login as DM**
- Click "Dungeon Master"
- Enter password: `admin` (or your configured password)
- You should see the new tabbed interface

---

## ✅ TAB-BY-TAB TEST GUIDE

### TAB 1: ⚙️ MANAGE
**Expected**: Asset sidebar + Chat panel + Mesa info
- [ ] Asset sidebar visible on left
- [ ] Can see "Mesa & Sincronização" container
- [ ] Chat history displays (green bg if synced)
- [ ] Chat input works
- [ ] Can see "Apply Changes" button (if any edits)

### TAB 2: 📦 ASSETS
**Expected**: Full-screen asset library
- [ ] Full-screen asset manager
- [ ] Can search/filter assets
- [ ] Can upload new files
- [ ] Folder organization works

### TAB 3: 🗺️ SCENE
**Expected**: Canvas with grid, tokens, fog of war
- [ ] White grid renders on dark background
- [ ] 3 colored tokens visible (PC/Enemy)
- [ ] Can drag tokens around
- [ ] Black fog overlay visible
- [ ] Vision circles show in green
- [ ] Toggle "Show Fog" checkbox works
- [ ] Grid size slider changes cell size
- [ ] Vision radius slider changes circle size

**Interactive Test**:
1. Click on a token (it should highlight yellow)
2. Drag it to a new position (should snap to grid)
3. Adjust vision radius slider
4. Uncheck "Show Fog" to see full map

### TAB 4: 📝 DIALOGUE
**Expected**: Dialogue editor with node tree
- [ ] Left sidebar shows node list
- [ ] Can click nodes to edit
- [ ] Character name field editable
- [ ] Dialogue text field editable
- [ ] Sprite position dropdown works (left/center/right)
- [ ] Add new node button works
- [ ] Delete button removes nodes

**Interactive Test**:
1. Click "Add Node" button
2. Enter character name (e.g., "Wizard")
3. Enter dialogue (e.g., "Greetings, adventurer!")
4. Click "Add Node" - should appear in tree
5. Click it in tree - should edit panel appear
6. Change sprite position to "left"
7. Click "Done"

### TAB 5: 🌍 ATMOSPHERE
**Expected**: Weather/time controls with sky preview
- [ ] Sky preview shows at top (color changes with time)
- [ ] ☀️ shows for day, 🌙 shows for night
- [ ] Weather icon displays current weather
- [ ] Time buttons (Dawn/Day/Dusk/Night) clickable
- [ ] Weather buttons (Clear/Rain/Snow/Fog/Storm) clickable
- [ ] Season buttons (Spring/Summer/Autumn/Winter) clickable
- [ ] Intensity slider works (0-100%)
- [ ] Auto-cycle checkbox enables/disables
- [ ] Preset buttons load atmospheres

**Interactive Test**:
1. Click "Night" button - sky should darken, moon appears
2. Click "Storm" weather button
3. Set intensity to 100%
4. Click "Icy Storm" preset
5. Check "Auto-cycle" - time should progress automatically
6. Wait 5-10 seconds, time should change through stages

### TAB 6: 🕹️ BROWSER
**Expected**: Retro 90s browser with mini-games
- [ ] Blue title bar with "Winterlake Browser v0.95 Beta"
- [ ] Windows 95-style buttons and toolbar
- [ ] 4 colorful sites visible (CoolGamer, FutureTech, News, Arcade)
- [ ] Address bar shows current site
- [ ] Back/Forward/Refresh buttons styled like Win95

**Mini-Games Test**:

#### 🎲 DICE ROLLER
1. Click "Dice Roller Game" link
2. Modal opens with dice selector
3. [ ] Dice emoji shown in preview
4. [ ] Slider adjusts number of dice (1-10)
5. [ ] Click d20 button - dice type changes
6. [ ] Click "ROLL DICE" - animation plays
7. [ ] Result shows in "Last Roll" section
8. [ ] History tracks previous rolls
9. Close game modal

#### 🧠 MEMORY GAME  
1. Go back to browser
2. Click "Memory Puzzle" link
3. Modal opens with card grid
4. [ ] Shows 16 cards (? symbol)
5. [ ] Stats show: MOVES, TIME, PAIRS
6. [ ] Click cards - they flip, showing emoji
7. [ ] Match pairs - they stay flipped (green)
8. [ ] Non-matching pairs flip back after delay
9. [ ] Move counter increments
10. [ ] Timer counts up
11. [ ] Win message appears when all matched
12. Click "New Game" to reset

#### 🎯 PUZZLE GAME
1. Go back to browser
2. Click "Slider Game" link
3. Modal opens with 15 colored tiles + 1 empty space
4. [ ] Can only click adjacent tiles
5. [ ] Tiles snap to grid
6. [ ] Move counter increments
7. [ ] Timer counts up
8. [ ] Winning tiles (1-15 in order) shows "SOLVED!"
9. Click "Reset" to shuffle again

---

## 📊 QUICK VALIDATION

Run this to check for TypeScript errors:
```bash
npm run build 2>&1 | grep -i "error"
# Should have NO output if compilation successful
```

---

## 🐛 TROUBLESHOOTING

**Issue**: Browser console errors
**Fix**: Check for missing imports in components

**Issue**: Styles not loading
**Fix**: Tailwind CSS cache - clear and restart: `npm run dev`

**Issue**: Dice/Memory/Puzzle not responding
**Fix**: Check console for React errors, close modal and reopen

**Issue**: Fog of War not showing
**Fix**: Make sure "Show Fog" checkbox is CHECKED

**Issue**: Tokens not dragging
**Fix**: Click token first (should highlight yellow), then drag

---

## ✨ SUMMARY

- **6 Tabs** - all implemented
- **3 Mini-Games** - fully playable
- **Fog of War** - complete with vision control
- **Dialogue Editor** - branching system
- **Weather System** - 4 seasons x 5 weather types
- **Asset Library** - drag-drop interface

**Total Time to Full Test**: ~10 minutes
**Expected Result**: All features working perfectly ✓

---

**Ready to test? Start the server and enjoy! 🎮**
