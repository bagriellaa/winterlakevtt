
import { type FC } from 'react';
import { Player } from '../types';
import PixelatedContainer from './PixelatedContainer';

interface PlayerHUDProps {
  player: Player;
}

const PlayerHUD: FC<PlayerHUDProps> = ({ player }) => {
  const hpPercentage = (player.hp / player.maxHp) * 100;

  return (
    <PixelatedContainer title={player.name} className="w-72">
      <div className="flex items-center space-x-3">
        <div className="w-16 h-16 border-2 border-[#00171f] flex-shrink-0 bg-[#00171f]">
          <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
        </div>
        <div className="w-full space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-xl">HP</span>
            <div className="w-full bg-[#00171f] h-6 border-2 border-[#00171f]">
              <div
                className="bg-[#c84c4c] h-full"
                style={{ width: `${hpPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </PixelatedContainer>
  );
};

export default PlayerHUD;
