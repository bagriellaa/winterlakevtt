// components/AudioMixer/AudioMixerPanel.tsx - Visual audio control panel

import React, { FC } from 'react';

interface AudioMixerPanelProps {
  musicVolume: number;
  ambientVolume: number;
  sfxVolume: number;
  masterVolume: number;
  isMuted: boolean;
  currentMusic: string | null;
  ambientTracks: Array<{ id: string; name: string }>;
  onMusicVolumeChange: (value: number) => void;
  onAmbientVolumeChange: (value: number) => void;
  onSFXVolumeChange: (value: number) => void;
  onMasterVolumeChange: (value: number) => void;
  onToggleMute: () => void;
}

const AudioMixerPanel: FC<AudioMixerPanelProps> = ({
  musicVolume,
  ambientVolume,
  sfxVolume,
  masterVolume,
  isMuted,
  currentMusic,
  ambientTracks,
  onMusicVolumeChange,
  onAmbientVolumeChange,
  onSFXVolumeChange,
  onMasterVolumeChange,
  onToggleMute,
}) => {
  const dbToPercent = (db: number): number => Math.round(((db + 40) / 40) * 100);

  return (
    <div
      className="bg-[#1a1a2e] border-4 border-[#00171f] p-6 rounded-lg shadow-2xl w-96"
      style={{ animation: 'fadeIn 0.3s ease-in' }}
    >
      <h3 className="text-3xl font-bold text-[#e0e1dd] mb-6 text-center">🎵 AUDIO MIXER</h3>

      {/* Master Volume */}
      <div className="mb-6 p-4 bg-[#16213e] border-2 border-[#00171f]">
        <div className="flex justify-between items-center mb-2">
          <label className="text-lg font-bold text-[#e0e1dd]">🔊 Master</label>
          <span className="text-sm text-[#7ea8d8]">{dbToPercent(masterVolume)}%</span>
        </div>
        <input
          type="range"
          min="-40"
          max="0"
          value={masterVolume}
          onChange={(e) => onMasterVolumeChange(Number(e.target.value))}
          className="w-full h-2 bg-[#003459] rounded cursor-pointer"
        />
        <button
          onClick={onToggleMute}
          className={`w-full mt-2 py-2 font-bold border-2 border-[#00171f] transition ${
            isMuted
              ? 'bg-[#c84c4c] text-white'
              : 'bg-[#28a745] text-white hover:bg-[#218838]'
          }`}
        >
          {isMuted ? '🔇 MUTED' : '🔊 UNMUTED'}
        </button>
      </div>

      {/* Music Volume */}
      <div className="mb-4 p-4 bg-[#16213e] border-2 border-[#00171f]">
        <div className="flex justify-between items-center mb-2">
          <label className="text-lg font-bold text-[#e0e1dd]">🎵 Music</label>
          <span className="text-sm text-[#7ea8d8]">{dbToPercent(musicVolume)}%</span>
        </div>
        <input
          type="range"
          min="-40"
          max="0"
          value={musicVolume}
          onChange={(e) => onMusicVolumeChange(Number(e.target.value))}
          className="w-full h-2 bg-[#e94560] rounded cursor-pointer"
        />
        {currentMusic && (
          <p className="text-xs text-[#7ea8d8] mt-2 truncate">
            Now playing: {currentMusic.split('/').pop()}
          </p>
        )}
      </div>

      {/* Ambient Volume */}
      <div className="mb-4 p-4 bg-[#16213e] border-2 border-[#00171f]">
        <div className="flex justify-between items-center mb-2">
          <label className="text-lg font-bold text-[#e0e1dd]">🌿 Ambient</label>
          <span className="text-sm text-[#7ea8d8]">{dbToPercent(ambientVolume)}%</span>
        </div>
        <input
          type="range"
          min="-40"
          max="0"
          value={ambientVolume}
          onChange={(e) => onAmbientVolumeChange(Number(e.target.value))}
          className="w-full h-2 bg-[#0f9560] rounded cursor-pointer"
        />
        {ambientTracks.length > 0 && (
          <div className="text-xs text-[#7ea8d8] mt-2">
            <p className="font-bold">Active: {ambientTracks.length}</p>
            {ambientTracks.map((track) => (
              <p key={track.id} className="truncate">
                • {track.name}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* SFX Volume */}
      <div className="p-4 bg-[#16213e] border-2 border-[#00171f]">
        <div className="flex justify-between items-center mb-2">
          <label className="text-lg font-bold text-[#e0e1dd]">💥 SFX</label>
          <span className="text-sm text-[#7ea8d8]">{dbToPercent(sfxVolume)}%</span>
        </div>
        <input
          type="range"
          min="-40"
          max="0"
          value={sfxVolume}
          onChange={(e) => onSFXVolumeChange(Number(e.target.value))}
          className="w-full h-2 bg-[#ff9900] rounded cursor-pointer"
        />
      </div>

      {/* Status Indicator */}
      <div className="mt-6 text-center text-xs text-[#7ea8d8]">
        <p>Master: {isMuted ? '🔇 MUTED' : '🔊 ACTIVE'}</p>
      </div>
    </div>
  );
};

export default AudioMixerPanel;
