import { type FC, useState, useRef, type WheelEvent, type MouseEvent } from 'react';
import DraggableWindow from './DraggableWindow';

interface ImageViewerWindowProps {
  src: string;
  onClose: () => void;
}

const ImageViewerWindow: FC<ImageViewerWindowProps> = ({ src, onClose }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const lastMousePosition = useRef({ x: 0, y: 0 });

  const handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    const scaleAmount = -e.deltaY * 0.001;
    setScale(prevScale => Math.min(Math.max(0.1, prevScale + scaleAmount), 10));
  };

  const handleMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return; // Only pan with left-click
    e.preventDefault();
    setIsPanning(true);
    lastMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };
  
  const handleMouseMove = (e: MouseEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - lastMousePosition.current.x;
    const dy = e.clientY - lastMousePosition.current.y;
    lastMousePosition.current = { x: e.clientX, y: e.clientY };
    setPosition(prevPos => ({ x: prevPos.x + dx, y: prevPos.y + dy }));
  };
  
  const handleMouseLeave = () => {
    setIsPanning(false);
  }

  const fileName = src.split('/').pop()?.split('?')[0] || 'Image';

  const initialWidth = typeof window !== 'undefined' ? window.innerWidth * 0.5 : 500;
  const initialHeight = typeof window !== 'undefined' ? window.innerHeight * 0.6 : 400;

  return (
    <DraggableWindow
      title={fileName}
      windowId="image-viewer"
      initialPosition={{ x: 100, y: 100 }}
      initialSize={{ width: Math.max(300, initialWidth), height: Math.max(300, initialHeight) }}
      onClose={onClose}
    >
      <div 
        className="w-full h-full bg-[#00171f] overflow-hidden select-none flex-grow"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
      >
        <img
          ref={imageRef}
          src={src}
          alt={fileName}
          onMouseDown={handleMouseDown}
          className="object-contain"
          style={{
            width: '100%',
            height: '100%',
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            cursor: isPanning ? 'grabbing' : 'grab',
          }}
          draggable="false"
        />
      </div>
    </DraggableWindow>
  );
};

export default ImageViewerWindow;
