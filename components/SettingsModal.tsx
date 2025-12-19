
import { type FC, type ChangeEvent } from 'react';
import { useGame } from '../hooks/useGame';
import PixelatedContainer from './PixelatedContainer';
import { useClickSound } from '../hooks/useClickSound';

interface SettingsModalProps {
  onClose: () => void;
}

const SettingsModal: FC<SettingsModalProps> = ({ onClose }) => {
  const { settings, setSettings } = useGame();
  const playClickSound = useClickSound();

  const handleVolumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSettings(prev => ({ ...prev, sfxVolume: parseFloat(e.target.value) }));
  };

  const handleLanguageChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSettings(prev => ({ ...prev, language: e.target.value as 'en' | 'pt' }));
  };

  const handleClose = () => {
    playClickSound();
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <PixelatedContainer title="Settings" className="w-full max-w-lg">
        <div className="space-y-6 text-[#00171f] text-2xl">
          {/* Volume Setting */}
          <div>
            <label htmlFor="sfx-volume" className="block mb-2">
              Sound Effects Volume: {Math.round(settings.sfxVolume * 100)}%
            </label>
            <input
              type="range"
              id="sfx-volume"
              min="0"
              max="1"
              step="0.01"
              value={settings.sfxVolume}
              onChange={handleVolumeChange}
              className="w-full h-4 bg-[#d1c2a4] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Language Setting */}
          <div>
            <label htmlFor="language-select" className="block mb-2">Language:</label>
            <select
              id="language-select"
              value={settings.language}
              onChange={handleLanguageChange}
              className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 text-xl focus:outline-none focus:ring-2 focus:ring-[#64b4c8]"
            >
              <option value="pt">Português</option>
              <option value="en">English</option>
            </select>
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="w-full bg-[#003459] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#004a80] transition-colors mt-4"
          >
            Close
          </button>
        </div>
      </PixelatedContainer>
    </div>
  );
};

export default SettingsModal;
