
import {
  type FC,
  useState,
  useEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
} from 'react';

const useIconPosition = (iconId: string, initialPosition: { x: number, y: number }) => {
    const getInitialPos = () => {
        try {
            const storedPos = localStorage.getItem(`icon-pos-${iconId}`);
            if (storedPos) return JSON.parse(storedPos);
        } catch (e) { console.error(e); }
        return initialPosition;
    };

    const [pos, setPos] = useState(getInitialPos);

    useEffect(() => {
        try {
            localStorage.setItem(`icon-pos-${iconId}`, JSON.stringify(pos));
        } catch (e) { console.error(e); }
    }, [pos, iconId]);

    return [pos, setPos] as const;
};

interface DesktopIconProps {
  icon: string;
  label: string;
  onDoubleClick: () => void;
  initialPosition: { x: number; y: number };
}

const DesktopIcon: FC<DesktopIconProps> = ({ icon, label, onDoubleClick, initialPosition }) => {
  const [pos, setPos] = useIconPosition(label, initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [isSelected, setIsSelected] = useState(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!nodeRef.current) return;
    const rect = nodeRef.current.getBoundingClientRect();
    offsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    setIsDragging(true);
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (!isDragging) return;
      setPos({
          x: e.clientX - offsetRef.current.x,
          y: e.clientY - offsetRef.current.y,
      });
    };
    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, setPos]);
  
  // Handle click outside to deselect
  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (nodeRef.current && !nodeRef.current.contains(event.target as Node)) {
        setIsSelected(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={nodeRef}
      onMouseDown={(e) => { handleMouseDown(e); setIsSelected(true); }}
      onDoubleClick={onDoubleClick}
      className="absolute flex flex-col items-center w-24 p-2 select-none transition-colors duration-100 hover:bg-[rgba(0,52,89,0.7)]"
      style={{ 
        left: `${pos.x}px`, 
        top: `${pos.y}px`, 
        cursor: isDragging ? 'grabbing' : 'grab',
        backgroundColor: isSelected ? 'rgba(0, 52, 89, 0.7)' : 'transparent',
        border: isSelected ? '1px dotted rgba(228, 213, 183, 0.5)' : '1px solid transparent'
      }}
    >
      <span className="text-5xl">{icon}</span>
      <span 
        className="text-white text-center mt-1 text-shadow-sm shadow-black px-1"
        style={{
            backgroundColor: isSelected ? '#003459' : 'transparent'
        }}
      >
        {label}
      </span>
    </div>
  );
};

export default DesktopIcon;
