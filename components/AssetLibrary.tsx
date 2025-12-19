// components/AssetLibrary.tsx - Asset library sidebar for DM

import React, { FC, useRef, useState } from 'react';
import { CampaignAsset } from '../types-immersive';
import { useAssetLibrary } from '../hooks/useAssetLibrary';
import { ASSET_TYPES } from '../constants-immersive';

interface AssetLibraryProps {
  campaignId: string | null;
  onAssetSelected?: (asset: CampaignAsset) => void;
  onAssetDragStart?: (asset: CampaignAsset, event: React.DragEvent) => void;
}

const AssetLibrary: FC<AssetLibraryProps> = ({ campaignId, onAssetSelected, onAssetDragStart }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeType, setActiveType] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const {
    assets,
    loading,
    error,
    uploadAsset,
    deleteAsset,
    toggleStar,
    filterAssets,
  } = useAssetLibrary({ campaignId });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files) return;

    for (const file of files) {
      // Determine type from file extension
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      let type: CampaignAsset['type'] = 'document';

      if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) type = 'image';
      else if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) type = 'music';
      else if (['mp4', 'webm'].includes(ext)) type = 'map';

      try {
        await uploadAsset(file, type, 'imported', []);
      } catch (err) {
        console.error(`Failed to upload ${file.name}:`, err);
      }
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const filteredAssets = filterAssets(activeType || undefined);
  const searchedAssets = filteredAssets.filter((a) =>
    a.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const assetTypes = Object.values(ASSET_TYPES);

  return (
    <div className="bg-[#1a1a2e] border-4 border-[#00171f] flex flex-col h-full max-w-xs">
      {/* Header */}
      <div className="bg-[#16213e] border-b-4 border-[#00171f] p-4">
        <h2 className="text-3xl text-[#e0e1dd] font-bold mb-2">📚 Asset Library</h2>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full bg-[#0f3460] hover:bg-[#1a5490] text-white p-2 border-2 border-[#00171f] text-xl font-bold mb-2"
        >
          ⬆️ Upload Asset
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*,audio/*,video/*,.pdf"
        />
        
        {/* Search */}
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="🔍 Search..."
          className="w-full bg-[#0f3460] text-white p-2 border-2 border-[#00171f] text-sm focus:outline-none"
        />
      </div>

      {/* Type Filter */}
      <div className="flex flex-wrap gap-1 p-2 bg-[#16213e] border-b-2 border-[#00171f]">
        <button
          onClick={() => setActiveType(null)}
          className={`px-2 py-1 text-xs border border-[#00171f] ${
            activeType === null
              ? 'bg-[#e94560] text-white'
              : 'bg-[#0f3460] text-[#e0e1dd] hover:bg-[#1a5490]'
          }`}
        >
          All
        </button>
        {assetTypes.map((type) => (
          <button
            key={type}
            onClick={() => setActiveType(type)}
            className={`px-2 py-1 text-xs border border-[#00171f] capitalize ${
              activeType === type
                ? 'bg-[#e94560] text-white'
                : 'bg-[#0f3460] text-[#e0e1dd] hover:bg-[#1a5490]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-[#c84c4c] text-white p-2 text-sm border-b-2 border-[#00171f]">
          ❌ {error}
        </div>
      )}
      {loading && (
        <div className="bg-[#0f3460] text-[#e0e1dd] p-2 text-sm border-b-2 border-[#00171f]">
          ⏳ Loading...
        </div>
      )}

      {/* Asset Grid */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {searchedAssets.length === 0 ? (
          <div className="p-4 text-center text-[#e0e1dd]">
            <p className="text-lg mb-2">📦 No assets found</p>
            <p className="text-sm opacity-75">Upload files to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 p-2">
            {searchedAssets.map((asset) => (
              <div
                key={asset.id}
                draggable
                onDragStart={(e) => {
                  onAssetDragStart?.(asset, e);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => onAssetSelected?.(asset)}
                className="bg-[#0f3460] border-2 border-[#00171f] p-2 cursor-move hover:bg-[#1a5490] transition group"
              >
                {/* Thumbnail */}
                <div className="bg-[#000] h-24 mb-1 flex items-center justify-center border border-[#00171f] overflow-hidden">
                  {asset.type === 'image' ? (
                    <img
                      src={asset.thumbnail || asset.url}
                      alt={asset.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : asset.type === 'music' ? (
                    <span className="text-4xl">🎵</span>
                  ) : asset.type === 'map' ? (
                    <span className="text-4xl">🗺️</span>
                  ) : (
                    <span className="text-4xl">📄</span>
                  )}
                </div>

                {/* Name */}
                <p className="text-xs text-[#e0e1dd] truncate font-bold">{asset.name}</p>

                {/* Category */}
                <p className="text-xs text-[#7ea8d8] truncate">{asset.category}</p>

                {/* Actions */}
                <div className="flex gap-1 mt-1 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(asset.id);
                    }}
                    className="flex-1 text-xs bg-yellow-600 hover:bg-yellow-700 text-white p-1"
                  >
                    {asset.starred ? '⭐' : '☆'}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteAsset(asset.id, asset.url);
                    }}
                    className="flex-1 text-xs bg-[#c84c4c] hover:bg-red-700 text-white p-1"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-[#16213e] border-t-4 border-[#00171f] p-2 text-xs text-[#7ea8d8]">
        {searchedAssets.length} asset{searchedAssets.length !== 1 ? 's' : ''} • {Math.round(assets.reduce((sum, a) => sum + a.metadata.size, 0) / 1024 / 1024)}MB
      </div>
    </div>
  );
};

export default AssetLibrary;
