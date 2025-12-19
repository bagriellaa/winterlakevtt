
import {
  type FC,
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { useGame } from '../hooks/useGame';
import { useClickSound } from '../hooks/useClickSound';
import { WindowType } from '../types';

const useWindowState = (windowId: string, initialSize: { width: number, height: number }, initialPosition?: { x: number, y: number }) => {
  const getInitialState = () => {
    const centerPosX = (window.innerWidth / 2) - (initialSize.width / 2);
    const centerPosY = (window.innerHeight / 2) - (initialSize.height / 2);
    const defaultPos = initialPosition || { x: centerPosX, y: centerPosY };

    try {
      const storedState = localStorage.getItem(`window-state-${windowId}`);
      if (storedState) {
        const parsed = JSON.parse(storedState);
        if (parsed.pos && typeof parsed.pos.x === 'number' && typeof parsed.pos.y === 'number') {
            return { 
              pos: {
                x: Math.max(0, Math.min(parsed.pos.x, window.innerWidth - (parsed.size?.width || initialSize.width))),
                y: Math.max(0, Math.min(parsed.pos.y, window.innerHeight - (parsed.size?.height || initialSize.height))),
              },
              size: parsed.size || initialSize 
            };
        }
      }
    } catch (error) { console.error(`Failed to parse window state for ${windowId}:`, error); }
    
    return { pos: defaultPos, size: initialSize };
  };

  const [state, setState] = useState(getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(`window-state-${windowId}`, JSON.stringify(state));
    } catch (error) { console.error(error); }
  }, [state, windowId]);

  return [state, setState] as const;
};

interface DraggableWindowProps {
  children: ReactNode;
  title: string;
  windowId: WindowType | string;
  initialSize?: { width: number, height: number };
  initialPosition?: { x: number, y: number };
  onClose?: () => void;
}

const DraggableWindow: FC<DraggableWindowProps> = ({ children, title, windowId, initialSize = { width: 400, height: 300 }, initialPosition, onClose }) => {
  const { dispatch, bringToFront, windowStack } = useGame();
  const [{ pos, size }, setState] = useWindowState(windowId, initialSize, initialPosition);

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);
  const playClickSound = useClickSound();

  const zIndex = 10 + (windowStack?.indexOf(windowId) ?? 0);

  const handleMouseDownDrag = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLButtonElement || (e.target as HTMLElement).closest('button')) return;
    bringToFront(windowId);
    const rect = nodeRef.current!.getBoundingClientRect();
    offsetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setIsDragging(true);
    e.preventDefault();
  };

  const handleMouseDownResize = (e: ReactMouseEvent<HTMLDivElement>) => {
    bringToFront(windowId);
    setIsResizing(true);
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setState(prev => ({ ...prev, pos: { 
            x: Math.max(0, e.clientX - offsetRef.current.x), 
            y: Math.max(0, e.clientY - offsetRef.current.y)
        }}));
      }
      if (isResizing) {
        setState(prev => ({ ...prev, size: { 
            width: Math.max(250, e.clientX - prev.pos.x + 8), // +8 for handle size
            height: Math.max(200, e.clientY - prev.pos.y + 8) 
        }}));
      }
    };
    const handleMouseUp = () => { setIsDragging(false); setIsResizing(false); };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, setState]);

  const handleMinimize = (e: ReactMouseEvent) => {
    e.stopPropagation(); playClickSound();
    dispatch({ type: 'TOGGLE_MINIMIZE_WINDOW', payload: { windowId: windowId as WindowType } });
  };
  
  const handleClose = (e: ReactMouseEvent) => {
    e.stopPropagation(); playClickSound();
    if (onClose) {
      onClose();
    } else {
      dispatch({ type: 'TOGGLE_WINDOW', payload: { windowId: windowId as WindowType } });
    }
  }

  return (
    <div
      ref={nodeRef}
      className="absolute bg-[#003459] border-4 border-[#00171f] p-1 flex flex-col"
      style={{
        left: `${pos.x}px`, top: `${pos.y}px`, zIndex,
        width: `${size.width}px`, height: `${size.height}px`,
        cursor: isDragging ? 'grabbing' : 'default',
      }}
      onMouseDown={() => bringToFront(windowId)}
    >
      <div 
        className="bg-[#e4d5b7] border-4 border-[#00171f] text-[#00171f] flex justify-between items-center px-2 py-0 flex-shrink-0"
        style={{ cursor: 'grab' }} onMouseDown={handleMouseDownDrag}
      >
        <h2 className="text-xl select-none truncate">{title}</h2>
        <div className="flex items-center gap-1">
            <button onClick={handleMinimize} className="text-2xl w-6 h-6 flex items-center justify-center bg-[#d1c2a4] border-2 border-[#00171f] hover:bg-[#bdae93]"> − </button>
            <button onClick={handleClose} className="text-xl w-6 h-6 flex items-center justify-center bg-[#c84c4c] text-white border-2 border-[#00171f] hover:bg-red-700"> X </button>
        </div>
      </div>
      <div className="bg-[#e4d5b7] border-4 border-t-0 border-[#00171f] flex-grow min-h-0 flex flex-col relative">
            <div className="flex-grow min-h-0 h-full w-full flex flex-col overflow-hidden">
              {children}
            </div>
            <div 
                className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
                onMouseDown={handleMouseDownResize}
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 12L12 0V12H0Z' fill='%2300171f'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'bottom right',
                }}
            />
      </div>
    </div>
  );
};

export default DraggableWindow;
