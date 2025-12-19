
import { type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import { useClickSound } from '../hooks/useClickSound';
import PixelatedContainer from '../components/PixelatedContainer';
import { Player } from '../types';

const CharacterCard: FC<{ player: Player; onSelect: () => void; onDelete: () => void }> = ({ player, onSelect, onDelete }) => {
    return (
        <div className="bg-[#003459] border-4 border-[#00171f] p-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 cursor-pointer flex-grow" onClick={onSelect}>
                <img src={player.avatar} alt={player.name} className="w-20 h-20 object-cover border-2 border-[#00171f]"/>
                <div className="text-left">
                    <h3 className="text-3xl">{player.name}</h3>
                    <p className="text-lg opacity-80 line-clamp-1">{player.backstory}</p>
                </div>
            </div>
             <button 
                onClick={onDelete} 
                className="bg-[#c84c4c] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-red-700 transition-colors self-stretch"
            >
                X
            </button>
        </div>
    )
}


const CharacterSelectPage: FC = () => {
  const { state, dispatch, currentGameId, isLoadingGame, gameError } = useGame();
  const navigate = useNavigate();
  const playClickSound = useClickSound();

  const handleSelect = (playerId: string) => {
    playClickSound();
    dispatch({ type: 'SET_ACTIVE_PLAYER_ID', payload: { id: playerId } });
    navigate('/game');
  };

  const handleCreate = () => {
    playClickSound();
    navigate('/character-create');
  };
  
  const handleDelete = (playerId: string) => {
    playClickSound();
    if (window.confirm("Are you sure you want to delete this character? This cannot be undone.")) {
        dispatch({ type: 'DELETE_PLAYER', payload: { id: playerId }});
    }
  }

  const handleBack = () => {
    playClickSound();
    navigate('/');
  }

  if (isLoadingGame) {
    return (
      <div className="bg-[#00171f] min-h-screen flex items-center justify-center text-[#e4d5b7] text-3xl">
        Carregando personagens da mesa...
      </div>
    );
  }

  if (gameError) {
    return (
      <div className="bg-[#00171f] min-h-screen flex items-center justify-center p-4">
        <PixelatedContainer title="Erro ao carregar a mesa" className="max-w-xl text-[#00171f] text-2xl space-y-4">
          <p>{gameError}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-[#003459] text-white p-3 border-2 border-[#00171f] hover:bg-[#004a80] transition-colors"
          >
            Voltar ao menu principal
          </button>
        </PixelatedContainer>
      </div>
    );
  }

  if (!currentGameId) {
    return (
      <div className="bg-[#00171f] min-h-screen flex items-center justify-center p-4">
        <PixelatedContainer title="Conecte-se a uma mesa" className="max-w-xl text-[#00171f] text-2xl space-y-4">
          <p>Você precisa informar o código de uma mesa primeiro.</p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-[#003459] text-white p-3 border-2 border-[#00171f] hover:bg-[#004a80] transition-colors"
          >
            Ir para o menu e conectar
          </button>
        </PixelatedContainer>
      </div>
    );
  }

  return (
    <div className="bg-[#00171f] min-h-screen text-[#e4d5b7] flex items-center justify-center p-4 sm:p-8">
      <PixelatedContainer title="Selecione seu personagem" className="w-full max-w-3xl">
        <div className="mb-4 text-[#00171f] text-xl">
          <p>Mesa conectada: <span className="font-semibold uppercase">{currentGameId}</span></p>
        </div>
        <div className="max-h-[60vh] overflow-y-auto scrollbar-hide pr-2 space-y-4">
          {state.players.length > 0 ? (
            state.players.map(player => (
              <CharacterCard 
                key={player.id} 
                player={player} 
                onSelect={() => handleSelect(player.id)}
                onDelete={() => handleDelete(player.id)}
               />
            ))
          ) : (
            <p className="text-center text-2xl text-[#00171f] py-8">Nenhum personagem por aqui. Crie um novo para começar!</p>
          )}
        </div>
        <div className="flex gap-4 mt-6">
            <button onClick={handleBack} className="w-full bg-[#6c757d] text-white p-3 text-3xl border-2 border-[#00171f] hover:bg-[#5a6268] transition-colors">
                Voltar
            </button>
            <button onClick={handleCreate} className="w-full bg-[#003459] text-white p-3 text-3xl border-2 border-[#00171f] hover:bg-[#004a80] transition-colors">
                + Criar personagem
            </button>
        </div>
      </PixelatedContainer>
    </div>
  );
};

export default CharacterSelectPage;
