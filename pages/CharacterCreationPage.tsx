
import { type FC, useState, type ChangeEvent, type FormEvent, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import { useClickSound } from '../hooks/useClickSound';
import PixelatedContainer from '../components/PixelatedContainer';
import { Player } from '../types';
import ImageUpload from '../components/ImageUpload';

const CharacterCreationPage: FC = () => {
  const { dispatch, state, currentGameId, isLoadingGame, gameError } = useGame();
  const navigate = useNavigate();
  const playClickSound = useClickSound();
  
  const [formState, setFormState] = useState({
    name: '',
    avatar: '',
    backstory: '',
    hp: '100',
    maxHp: '100',
  });

  const avatarUrl = useMemo(() => {
    return formState.avatar || `https://api.dicebear.com/8.x/pixel-art/svg?seed=${formState.name}`;
  }, [formState.avatar, formState.name]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarUpload = (base64: string) => {
    setFormState(prev => ({...prev, avatar: base64}));
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    playClickSound();

    if (!formState.name.trim()) {
        alert("O nome do personagem é obrigatório.");
        return;
    }

    const fallbackLocation = state.locations[0]?.id ?? 'loc-0';
    const newPlayer: Player = {
        id: `player-${Date.now()}`,
        name: formState.name,
        avatar: avatarUrl,
        backstory: formState.backstory,
        hp: parseInt(formState.hp, 10) || 100,
        maxHp: parseInt(formState.maxHp, 10) || 100,
        inventory: [],
        currentLocationId: fallbackLocation,
    };

    dispatch({ type: 'ADD_PLAYER', payload: newPlayer });
    dispatch({ type: 'SET_ACTIVE_PLAYER_ID', payload: { id: newPlayer.id } });
    navigate('/game');
  };

  const handleBack = () => {
    playClickSound();
    navigate('/character-select');
  }

  if (isLoadingGame) {
    return (
      <div className="bg-[#00171f] min-h-screen flex items-center justify-center text-[#e4d5b7] text-3xl">
        Preparando o criador de personagens...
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
          <p>Informe o código de uma mesa antes de criar um personagem.</p>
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
      <PixelatedContainer title="Crie seu personagem" className="w-full max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4 text-[#00171f] text-xl">
          <div>
            <label className="block mb-1">Nome:</label>
            <input type="text" name="name" value={formState.name} onChange={handleChange} required className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]" />
          </div>
          <div>
            <label className="block mb-1">Avatar:</label>
            <ImageUpload onUpload={handleAvatarUpload} currentImage={formState.avatar} />
            <p className="text-sm mt-1">Se deixar em branco, um avatar pixelado será gerado a partir do nome.</p>
          </div>
           <div className="grid grid-cols-2 gap-4">
                <div>
                    <label>HP:</label>
                    <input type="number" name="hp" value={formState.hp} onChange={handleChange} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]" />
                </div>
                <div>
                    <label>HP Máximo:</label>
                    <input type="number" name="maxHp" value={formState.maxHp} onChange={handleChange} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]" />
                </div>
            </div>
          <div>
            <label className="block mb-1">História:</label>
            <textarea name="backstory" value={formState.backstory} onChange={handleChange} rows={4} className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]"></textarea>
          </div>
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={handleBack} className="w-full bg-[#6c757d] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#5a6268] transition-colors">
              Voltar
            </button>
            <button type="submit" className="w-full bg-[#003459] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#004a80] transition-colors">
              Criar e entrar
            </button>
          </div>
        </form>
      </PixelatedContainer>
    </div>
  );
};

export default CharacterCreationPage;
