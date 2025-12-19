
import { type FC } from 'react';
import DraggableWindow from './DraggableWindow';
import { MinigameId } from '../types';

interface MinigameWindowProps {
  minigameId: MinigameId;
  url: string;
  onClose: () => void;
}

const MINIGAME_DEFAULTS: Record<MinigameId, { title: string; size: { width: number, height: number } }> = {
    'lockpick': { title: 'Bypass Lock', size: { width: 960, height: 680 } },
    'password': { title: 'Sequence Cracker', size: { width: 980, height: 500 } },
    'wires': { title: 'Circuit Re-router', size: { width: 960, height: 650 } },
    'lightsout': { title: 'Node Grid', size: { width: 960, height: 600 } },
    'termo': { title: 'DE-COD3', size: { width: 900, height: 720 } },
};

const MinigameWindow: FC<MinigameWindowProps> = ({ minigameId, url, onClose }) => {
    const defaults = MINIGAME_DEFAULTS[minigameId];

    if (!defaults || !url) {
        console.error(`Minigame "${minigameId}" with URL "${url}" could not be loaded.`);
        // Optionally render an error window
        return null;
    }
    
    // The windowId needs to be unique to store its position independently
    const windowId = `minigame-${minigameId}`;

    return (
        <DraggableWindow
            title={defaults.title}
            windowId={windowId}
            initialSize={defaults.size}
            onClose={onClose}
        >
            <iframe
                src={url}
                title={defaults.title}
                className="w-full h-full border-none flex-grow bg-gray-800"
                sandbox="allow-scripts allow-same-origin" // Security for external links
            />
        </DraggableWindow>
    );
};

export default MinigameWindow;
