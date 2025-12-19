import { type FC, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import PixelatedContainer from '../components/PixelatedContainer';
import { useGame } from '../hooks/useGame';

type Mode = 'login' | 'create';

const DMLoginPage: FC = () => {
  const navigate = useNavigate();
  const {
    loginDm,
    createGame,
    currentGameId,
    isDmAuthenticated,
    isLoadingGame,
    dmInviteCode,
    gameError,
  } = useGame();

  const [mode, setMode] = useState<Mode>('login');
  const [gameId, setGameId] = useState(currentGameId ?? '');
  const [dmPassword, setDmPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mesaName, setMesaName] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackVariant, setFeedbackVariant] = useState<'success' | 'error' | 'info' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setGameId(currentGameId ?? '');
  }, [currentGameId]);

  const shareLink = useMemo(() => {
    if (!dmInviteCode) return '';
    if (typeof window === 'undefined') return '';
    const base = `${window.location.origin}${window.location.pathname}#/character-select?mesa=`;
    return `${base}${encodeURIComponent(dmInviteCode)}`;
  }, [dmInviteCode]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    setFeedbackVariant(null);

    try {
      if (!gameId.trim()) {
        throw new Error('Informe um código de jogo.');
      }
      if (!dmPassword) {
        throw new Error('Informe a senha do DM.');
      }

      setIsSubmitting(true);

      if (mode === 'create') {
        if (dmPassword !== confirmPassword) {
          throw new Error('As senhas não coincidem.');
        }
        await createGame({
          gameId,
          password: dmPassword,
          name: mesaName || undefined,
        });
        setFeedback('Mesa criada! Redirecionando para o painel...');
      } else {
        await loginDm({ gameId, password: dmPassword });
        setFeedback('Autenticado com sucesso! Redirecionando...');
      }

      setFeedbackVariant('success');
      setTimeout(() => navigate('/dm/panel'), 400);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setFeedback(message);
      setFeedbackVariant('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const switchTo = (nextMode: Mode) => {
    setMode(nextMode);
    setFeedback(null);
    setFeedbackVariant(null);
  };

  const effectiveVariant = gameError ? 'error' : feedbackVariant;
  const feedbackClasses = effectiveVariant === 'success'
    ? 'text-[#0f5132] bg-[#d1e7dd] border-[#0f5132]'
    : effectiveVariant === 'info'
    ? 'text-[#084298] bg-[#cfe2ff] border-[#084298]'
    : 'text-[#7a1b1b] bg-[#f8d7da] border-[#7a1b1b]';

  return (
    <div className="bg-[#00171f] min-h-screen flex items-center justify-center text-[#e4d5b7] p-4">
      <div className="w-full max-w-3xl space-y-6">
        <PixelatedContainer title="Acesso do DM" className="w-full">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <button
              className={`flex-1 p-3 border-2 border-[#00171f] text-2xl transition-colors ${
                mode === 'login' ? 'bg-[#003459] text-white' : 'bg-[#6c757d] hover:bg-[#5a6268]'
              }`}
              onClick={() => switchTo('login')}
            >
              Entrar em mesa existente
            </button>
            <button
              className={`flex-1 p-3 border-2 border-[#00171f] text-2xl transition-colors ${
                mode === 'create' ? 'bg-[#003459] text-white' : 'bg-[#6c757d] hover:bg-[#5a6268]'
              }`}
              onClick={() => switchTo('create')}
            >
              Criar nova mesa
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-[#00171f] text-xl">
            <div>
              <label className="block mb-1">Código da mesa:</label>
              <input
                type="text"
                value={gameId}
                onChange={(event) => setGameId(event.target.value)}
                placeholder="inverno-1987"
                className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8] uppercase tracking-wide"
              />
              <p className="text-sm text-[#3b4d56] mt-1">
                Letras, números e hífens são aceitos. Esse código será compartilhado com os jogadores.
              </p>
            </div>

            {mode === 'create' && (
              <div>
                <label className="block mb-1">Nome da mesa (opcional):</label>
                <input
                  type="text"
                  value={mesaName}
                  onChange={(event) => setMesaName(event.target.value)}
                  placeholder="Noite em Winterlake"
                  className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]"
                />
              </div>
            )}

            <div>
              <label className="block mb-1">Senha do DM:</label>
              <input
                type="password"
                value={dmPassword}
                onChange={(event) => setDmPassword(event.target.value)}
                className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]"
              />
            </div>

            {mode === 'create' && (
              <div>
                <label className="block mb-1">Confirmar senha:</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full bg-[#d1c2a4] border-2 border-[#00171f] p-2 focus:outline-none focus:ring-2 focus:ring-[#64b4c8]"
                />
              </div>
            )}

            {(feedback || gameError) && (
              <p className={`border-2 px-3 py-2 ${feedbackClasses}`}>
                {feedback || gameError}
              </p>
            )}

            <div className="flex items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleGoBack}
                className="w-full bg-[#6c757d] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#5a6268] transition-colors"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isLoadingGame}
                className="w-full bg-[#003459] text-white p-2 text-2xl border-2 border-[#00171f] hover:bg-[#004a80] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {mode === 'create' ? 'Criar mesa' : 'Entrar como DM'}
              </button>
            </div>
          </form>
        </PixelatedContainer>

        {isDmAuthenticated && currentGameId && (
          <PixelatedContainer title="Mesa pronta" className="w-full" contentClassName="text-[#00171f] text-xl space-y-2">
            <p>Você já está autenticado como DM na mesa <span className="font-bold uppercase">{currentGameId}</span>.</p>
            {shareLink && (
              <div>
                <p className="font-semibold">Convide os jogadores com este link:</p>
                <code className="block bg-[#d1c2a4] border-2 border-[#00171f] p-2 break-all text-lg mt-1">
                  {shareLink}
                </code>
              </div>
            )}
            <div className="pt-2">
              <button
                onClick={() => navigate('/dm/panel')}
                className="w-full bg-[#003459] text-white p-3 border-2 border-[#00171f] hover:bg-[#004a80] transition-colors text-2xl"
              >
                Ir para o Painel do DM
              </button>
            </div>
          </PixelatedContainer>
        )}
      </div>
    </div>
  );
};

export default DMLoginPage;
