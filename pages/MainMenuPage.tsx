
import { type FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClickSound } from '../hooks/useClickSound';
import SettingsModal from '../components/SettingsModal';
import PixelatedContainer from '../components/PixelatedContainer';
import { useGame } from '../hooks/useGame';

const MainMenuPage: FC = () => {
  const playClickSound = useClickSound();
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);
  const {
    joinGame,
    leaveGame,
    currentGameId,
    isLoadingGame,
    gameError,
  } = useGame();

  const [gameCode, setGameCode] = useState(currentGameId ?? '');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusVariant, setStatusVariant] = useState<'success' | 'info' | 'error' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const displayMessage = statusMessage || gameError;
  const displayVariant = gameError ? 'error' : statusVariant;
  let messageClasses = 'px-3 py-2 border-2 text-[#7a1b1b] bg-[#f8d7da] border-[#7a1b1b]';
  if (displayVariant === 'success') {
    messageClasses = 'px-3 py-2 border-2 text-[#0f5132] bg-[#d1e7dd] border-[#0f5132]';
  } else if (displayVariant === 'info') {
    messageClasses = 'px-3 py-2 border-2 text-[#084298] bg-[#cfe2ff] border-[#084298]';
  }

  useEffect(() => {
    setGameCode(currentGameId ?? '');
  }, [currentGameId]);

  const handleNavigate = (path: string) => {
    playClickSound();
    navigate(path);
  };

  const handleSettingsClick = () => {
    playClickSound();
    setShowSettings(true);
  }

  const handleJoinGame = async () => {
    playClickSound();
    setStatusMessage(null);
    setStatusVariant(null);

    try {
      setIsProcessing(true);
      await joinGame(gameCode);
      setStatusMessage('Conectado à mesa com sucesso!');
      setStatusVariant('success');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setStatusMessage(message);
      setStatusVariant('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLeaveGame = () => {
    playClickSound();
    leaveGame();
    setStatusMessage('Desconectado. Informe um novo código para entrar em uma mesa.');
    setStatusVariant('info');
  };

  return (
    <div className="bg-[#00171f] min-h-screen text-[#e4d5b7] flex flex-col items-center justify-center p-4 text-4xl overflow-hidden">
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        .animate-fadeIn { animation: fadeIn 1.5s ease-in-out; }
        .animate-float { animation: float 6s ease-in-out infinite; }
      `}</style>
      
      <div className="text-center animate-fadeIn mb-8">
        <h1 className="text-8xl mb-4 animate-float">Winterlake VTT</h1>
        <p className="text-2xl mb-16">The ice is thin, and the water is deep.</p>
      </div>

      <PixelatedContainer title="Conectar à mesa" className="w-full max-w-2xl mb-10 animate-fadeIn" contentClassName="text-[#00171f]">
        <p className="text-xl mb-4">
          Use o código compartilhado pelo DM para entrar na mesa. Você continua conectado até escolher sair ou mudar o código.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={gameCode}
            onChange={(event) => setGameCode(event.target.value)}
            placeholder="Ex: inverno-1987"
            className="flex-1 bg-[#d1c2a4] border-2 border-[#00171f] p-3 text-2xl focus:outline-none focus:ring-2 focus:ring-[#64b4c8] uppercase tracking-wider"
          />
          <div className="flex gap-4 sm:w-auto w-full">
            <button
              onClick={handleJoinGame}
              disabled={isProcessing || isLoadingGame}
              className="flex-1 bg-[#003459] text-white px-6 py-3 border-2 border-[#00171f] hover:bg-[#004a80] transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-2xl"
            >
              {isLoadingGame ? 'Conectando...' : 'Conectar'}
            </button>
            {currentGameId && (
              <button
                onClick={handleLeaveGame}
                className="flex-1 bg-[#6c757d] text-white px-6 py-3 border-2 border-[#00171f] hover:bg-[#5a6268] transition-colors text-2xl"
              >
                Sair
              </button>
            )}
          </div>
        </div>
        <div className="mt-4 space-y-2 text-xl">
          {currentGameId && (
            <p>
              Conectado à mesa: <span className="font-bold uppercase">{currentGameId}</span>
            </p>
          )}
          {displayMessage && (
            <p className={messageClasses}>
              {displayMessage}
            </p>
          )}
        </div>
      </PixelatedContainer>

      <div className="space-y-6 animate-fadeIn" style={{ animationDelay: '0.5s' }}>
        <button 
          onClick={() => handleNavigate('/character-select')}
          className="block w-96 bg-[#003459] text-white p-4 border-4 border-[#00171f] hover:bg-[#004a80] transition-all duration-300 transform hover:scale-105"
        >
          Sou Player
        </button>
        <button 
          onClick={() => handleNavigate('/dm')}
          className="block w-96 bg-[#003459] text-white p-4 border-4 border-[#00171f] hover:bg-[#004a80] transition-all duration-300 transform hover:scale-105"
        >
          Sou DM
        </button>
        <button 
          onClick={handleSettingsClick}
          className="block w-96 bg-[#6c757d] text-white p-4 border-4 border-[#00171f] hover:bg-[#5a6268] transition-all duration-300 transform hover:scale-105"
        >
          Configurações
        </button>
      </div>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
};

export default MainMenuPage;
