
import { type FC } from 'react';
import DraggableWindow from './DraggableWindow';
import { useGame } from '../hooks/useGame';

const HACKING_TERMINAL_URL = "https://stalwart-hotteok-28c36c.netlify.app/";

const HackingTerminalWindow: FC = () => {
    const { dispatch } = useGame();

    return (
        <DraggableWindow
            title="RETROHACK TERMINAL"
            windowId="hacking-terminal"
            initialSize={{ width: 800, height: 600 }}
            onClose={() => dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId: 'hacking-terminal' } })}
        >
            <iframe
                src={HACKING_TERMINAL_URL}
                title="Hacking Terminal"
                className="w-full h-full border-none flex-grow bg-black"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
        </DraggableWindow>
    );
};

export default HackingTerminalWindow;
