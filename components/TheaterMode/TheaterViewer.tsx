// components/TheaterMode/TheaterViewer.tsx - Immersive full-screen theater mode for players

import React, { FC, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TheaterScene {
  id: string;
  backgroundImage?: string;
  backgroundMusic?: string;
  narrativeText: string;
  characters?: Array<{
    position: 'left' | 'center' | 'right';
    sprite: string;
    emotion: string;
  }>;
  choices?: Array<{
    id: string;
    text: string;
    onSelect: () => void;
  }>;
  duration?: number; // auto-advance after ms
}

interface TheaterViewerProps {
  scene: TheaterScene;
  isActive: boolean;
  onNext?: () => void;
  onChoiceSelect?: (choiceId: string) => void;
  textSpeed?: number; // chars per second, default 50
  autoAdvance?: boolean;
}

const TheaterViewer: FC<TheaterViewerProps> = ({
  scene,
  isActive,
  onNext,
  onChoiceSelect,
  textSpeed = 50,
  autoAdvance = false,
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTextComplete, setIsTextComplete] = useState(false);
  const textTimeoutRef = useRef<NodeJS.Timeout>();
  const characterIndex = useRef(0);

  // Typewriter effect
  useEffect(() => {
    if (!isActive || !scene.narrativeText) return;

    characterIndex.current = 0;
    setDisplayedText('');
    setIsTextComplete(false);

    const typeLetter = () => {
      if (characterIndex.current < scene.narrativeText.length) {
        setDisplayedText((prev) => prev + scene.narrativeText[characterIndex.current]);
        characterIndex.current++;
        const delay = 1000 / textSpeed;
        textTimeoutRef.current = setTimeout(typeLetter, delay);
      } else {
        setIsTextComplete(true);
        // Auto-advance if enabled
        if (autoAdvance && scene.duration) {
          textTimeoutRef.current = setTimeout(onNext, scene.duration);
        }
      }
    };

    textTimeoutRef.current = setTimeout(typeLetter, 50);

    return () => {
      if (textTimeoutRef.current) clearTimeout(textTimeoutRef.current);
    };
  }, [scene, isActive, textSpeed, autoAdvance, onNext]);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1 }}
        className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden"
      >
        {/* Background Image */}
        {scene.backgroundImage && (
          <motion.div
            key={scene.backgroundImage}
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0"
            style={{
              backgroundImage: `url('${scene.backgroundImage}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Vignette effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30" />
          </motion.div>
        )}

        {/* Character Sprites */}
        <div className="absolute inset-0 flex items-center justify-between px-8 pointer-events-none">
          {scene.characters?.map((char, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: char.position === 'left' ? -100 : 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: char.position === 'left' ? -100 : 100 }}
              transition={{ duration: 0.6, delay: idx * 0.2 }}
              className={`h-96 ${
                char.position === 'left'
                  ? 'ml-0'
                  : char.position === 'right'
                  ? 'mr-0'
                  : 'mx-auto'
              }`}
            >
              <img
                src={char.sprite}
                alt={`Character ${idx}`}
                className="h-full object-contain drop-shadow-2xl"
              />
            </motion.div>
          ))}
        </div>

        {/* Narrative Text Box */}
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent pt-20 pb-8 px-8 z-40"
        >
          <div className="max-w-4xl mx-auto">
            {/* Narrative Text */}
            <div className="text-center min-h-32">
              <p className="text-3xl md:text-4xl font-serif text-white leading-relaxed drop-shadow-lg">
                {displayedText}
                {!isTextComplete && <span className="animate-pulse">▌</span>}
              </p>
            </div>

            {/* Choices */}
            {isTextComplete && scene.choices && scene.choices.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="flex flex-wrap gap-4 justify-center mt-8"
              >
                {scene.choices.map((choice, idx) => (
                  <motion.button
                    key={choice.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, delay: idx * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onChoiceSelect?.(choice.id)}
                    className="px-6 py-3 bg-[#e94560] hover:bg-[#ff6b7a] text-white font-bold text-xl border-4 border-white shadow-lg transition-all"
                  >
                    {choice.text}
                  </motion.button>
                ))}
              </motion.div>
            )}

            {/* Controls */}
            {isTextComplete && !scene.choices && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="flex justify-center gap-4 mt-8"
              >
                <button
                  onClick={onNext}
                  className="px-8 py-3 bg-[#003459] hover:bg-[#0f5a99] text-white font-bold text-2xl border-4 border-white shadow-lg transition-all"
                >
                  ⏭️ NEXT
                </button>
                <button
                  onClick={() => {
                    setDisplayedText(scene.narrativeText);
                    setIsTextComplete(true);
                  }}
                  className="px-8 py-3 bg-[#666] hover:bg-[#999] text-white font-bold text-lg border-4 border-white shadow-lg transition-all"
                >
                  ⏩ SKIP
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Skip intro button (always visible) */}
        {!isTextComplete && (
          <div className="absolute top-8 right-8 z-50">
            <button
              onClick={() => {
                if (textTimeoutRef.current) clearTimeout(textTimeoutRef.current);
                setDisplayedText(scene.narrativeText);
                setIsTextComplete(true);
              }}
              className="text-white/50 hover:text-white text-sm underline transition"
            >
              Skip ▶
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default TheaterViewer;
