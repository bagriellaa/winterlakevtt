
import { type FC } from 'react';
import { Link } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import PixelatedContainer from '../components/PixelatedContainer';
import PlayerHUD from '../components/PlayerHUD';
import ImageViewerWindow from '../components/ImageViewerWindow';

const IndexPage: FC = () => {
  const { state, dispatch } = useGame();
  const player = state.players.find(p => p.id === state.activePlayerId);

  const { openWindows } = state;
  const isMapViewerOpen = openWindows.includes('main-map-viewer');

  const handleMapClick = () => {
    dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId: 'main-map-viewer' } });
  }

  if (!player) {
    return (
      <div className="bg-[#00171f] h-screen flex items-center justify-center text-white text-4xl">
        No active player selected.
      </div>
    );
  }

  return (
    <div className="bg-[#00171f] h-screen text-[#e4d5b7] p-4 sm:p-8 flex flex-col md:flex-row gap-8 text-xl overflow-hidden relative">
      <Link to="/dm" className="absolute top-4 right-4 z-10">
        <PixelatedContainer className="bg-[#003459] !border-[#e4d5b7] hover:bg-[#004a80] transition-colors">
            <div className="px-3 py-0 text-xl text-white">DM Panel</div>
        </PixelatedContainer>
      </Link>

      <div className="flex-grow h-[50vh] md:h-auto border-4 border-[#00171f] bg-black cursor-zoom-in" onClick={handleMapClick}>
        <img
          src={state.world.mainMapUrl}
          alt="Winterlake Map"
          className="w-full h-full object-contain"
        />
      </div>

      {isMapViewerOpen && (
        <ImageViewerWindow
          src={state.world.mainMapUrl}
          onClose={() => dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId: 'main-map-viewer' } })}
        />
      )}

      {/* This container needed proper flex properties to allow its child to scroll */}
      <div className="w-full md:w-[450px] flex-shrink-0 flex flex-col overflow-hidden">
        <PixelatedContainer title="Winterlake" className="h-full flex flex-col" contentClassName="flex flex-col overflow-hidden">
          <div className="mt-4">
            <PlayerHUD player={player} />
          </div>

          <div className="my-4 border-t-4 border-b-4 border-double border-[#00171f] py-2">
            <h3 className="text-2xl text-center text-[#00171f]">Locations</h3>
          </div>

          {/* Added min-h-0 to allow this flex child to shrink and enable scrolling */}
          <div className="flex-grow overflow-y-auto scrollbar-hide pr-2 min-h-0">
            <ul className="space-y-1">
              {state.locations.map((location) => {
                const isLocked = location.isLocked;
                return (
                  <li key={location.id}>
                    <Link
                      to={isLocked ? '#' : `/location/${location.id}`}
                      className={`block p-1 transition-colors duration-200 text-[#00171f] flex justify-between items-center ${
                        isLocked 
                          ? 'cursor-not-allowed text-gray-500 line-through' 
                          : 'hover:bg-[#d1c2a4]'
                      }`}
                      onClick={(e) => { if (isLocked) e.preventDefault(); }}
                    >
                      {location.name}
                      {isLocked && <span className="text-xl">🔒</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          
        </PixelatedContainer>
      </div>
    </div>
  );
};

export default IndexPage;
