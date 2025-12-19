// NEXT_STEP.md - Quick integration guide for AssetLibrary

# 🚀 NEXT STEP: Integrate AssetLibrary into DMPanelPage

## What to Do Right Now

### 1. Add Import to DMPanelPage.tsx

Find this line (top of file):
```tsx
import PixelatedContainer from '../components/PixelatedContainer';
```

Add below it:
```tsx
import AssetLibrary from '../components/AssetLibrary';
```

### 2. Modify the Layout

In DMPanelPage.tsx, the main return should become:

**BEFORE** (current):
```tsx
return (
  <div className="flex flex-col h-full bg-[#1a1a2e] p-4">
    {/* All your existing DM panel content */}
    <PixelatedContainer title="Chat">
      {/* ... */}
    </PixelatedContainer>
    
    {/* ... more containers ... */}
  </div>
);
```

**AFTER** (with AssetLibrary):
```tsx
return (
  <div className="flex gap-4 h-full bg-[#1a1a2e] p-4">
    {/* Asset Library Sidebar - NEW */}
    <div className="flex-shrink-0">
      <AssetLibrary 
        campaignId={currentGameId}
        onAssetSelected={(asset) => {
          console.log('Selected asset:', asset);
          // Handle asset selection
        }}
        onAssetDragStart={(asset, event) => {
          console.log('Dragging asset:', asset);
          // Handle drag start - store asset for drop
          event.dataTransfer.setData('asset', JSON.stringify(asset));
        }}
      />
    </div>

    {/* Main DM Panel - Existing Content */}
    <div className="flex-1 flex flex-col overflow-auto">
      {/* All your existing DM panel content goes here */}
      {/* Scroll down in DMPanelPage and cut/paste the content into here */}
    </div>
  </div>
);
```

### 3. Test It

After making changes:

```bash
npm run dev
```

Then:
1. Open http://localhost:5173 in browser
2. Login as DM
3. You should see the AssetLibrary on the left side
4. Try uploading a test image

### 4. Firestore Permissions

Make sure your Firestore rules allow uploads:

**Go to Firebase Console → Firestore Database → Rules**

Add this rule:
```
match /campaign_assets/{document=**} {
  allow read: if request.auth != null;
  allow write: if request.auth != null;
}
```

---

## Troubleshooting

### "ModuleNotFoundError: No module named 'react-dnd'"
```bash
npm install react-dnd@^16.0.1 react-dnd-html5-backend@^16.0.1
```

### AssetLibrary doesn't show
- Check that `campaignId` is not null
- Check browser console for errors
- Make sure you're logged in as DM

### Upload fails
- Check file size (max 50MB)
- Check Firestore rules allow write
- Check Cloud Storage is enabled in Firebase

### Drag-drop doesn't work
- Make sure `onAssetDragStart` handler is defined
- Test with Chrome first (best drag-drop support)

---

## Next Integration Features

After AssetLibrary is working, you can add:

### 1. Drag-drop into preview area
```tsx
onDrop={(event) => {
  const asset = JSON.parse(event.dataTransfer.getData('asset'));
  // Set as background, add to scene, etc
}}
```

### 2. Asset categories in DM panel
```tsx
// Show "Recent Assets" or "Favorites"
<div>
  <h3>⭐ Recent Assets</h3>
  {recentAssets.map(asset => (
    <AssetCard key={asset.id} asset={asset} />
  ))}
</div>
```

### 3. Quick actions
```tsx
// Right-click menu on asset
<ContextMenu>
  <MenuItem>Set as Background</MenuItem>
  <MenuItem>Add to Scene</MenuItem>
  <MenuItem>Play Music</MenuItem>
  <MenuItem>Delete</MenuItem>
</ContextMenu>
```

---

## File Structure After Integration

```
winterlake-vtt/
├── components/
│   ├── AssetLibrary.tsx          ← NEW
│   ├── DMPanelPage.tsx           ← MODIFIED
│   └── ... (existing)
├── hooks/
│   ├── useAssetLibrary.ts        ← NEW
│   └── ... (existing)
├── services/
│   ├── assetService.ts           ← NEW
│   └── ... (existing)
├── constants-immersive.ts        ← NEW
├── types-immersive.ts            ← NEW
└── ... (existing)
```

---

## Commands to Run

```bash
# Install new dependencies
npm install react-dnd@^16.0.1 react-dnd-html5-backend@^16.0.1 tone@^14.8.49 framer-motion@^11.0.8 zustand@^4.5.2

# Start dev server
npm run dev

# Build for production
npm run build
```

---

## Expected Result

After integration, you should see:

```
┌─────────────────────────────────┬──────────────────────────────┐
│   Asset Library (Left)          │  DM Panel (Right)            │
│                                 │                              │
│ 📚 Asset Library                │ ⚙️ Settings                 │
│ [⬆️ Upload Asset]               │ [Save Changes]               │
│ 🔍 Search...                    │                              │
│ [All] [Maps] [Images] [Music]   │ 💬 Chat                    │
│                                 │ [To: All Players]            │
│ ┌─────────────────────┐         │ [Type message...]  [Send]    │
│ │ 🗺️ Battle Map       │         │                              │
│ │ tavern.png          │         │ 👥 Players                 │
│ │ [⭐] [✕]          │         │ • Fighter (HP: 100/100)     │
│ └─────────────────────┘         │ • Wizard (HP: 45/80)        │
│                                 │                              │
│ ┌─────────────────────┐         │ 🗺️ Locations               │
│ │ 🎵 Tavern Music     │         │ • Tavern                    │
│ │ tavern-loop.mp3     │         │ • Forest                    │
│ │ [⭐] [✕]          │         │ • Castle                    │
│ └─────────────────────┘         │                              │
└─────────────────────────────────┴──────────────────────────────┘
```

---

## Success Checklist ✅

- [ ] AssetLibrary component imported in DMPanelPage
- [ ] Dependencies installed
- [ ] No console errors on startup
- [ ] AssetLibrary visible on left side
- [ ] Upload button works
- [ ] File appears in library after upload
- [ ] Can drag asset (blue outline appears)
- [ ] Star button toggles favorite
- [ ] Delete button removes asset

---

## Questions?

If something breaks:
1. Check console for error messages
2. Make sure all imports are correct
3. Check that campaignId is being passed
4. Try clearing browser cache (Ctrl+Shift+Delete)
5. Restart dev server (Ctrl+C, then `npm run dev`)

---

**Ready to Build!** 🚀
