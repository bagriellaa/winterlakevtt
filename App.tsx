
import { type FC, type ReactElement } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import { useGame } from './hooks/useGame';
import IndexPage from './pages/IndexPage';
import LocationPage from './pages/LocationPage';
import DMLoginPage from './pages/DMLoginPage';
import DMPanelPageNew from './pages/DMPanelPageNew';
import MainMenuPage from './pages/MainMenuPage';
import CharacterSelectPage from './pages/CharacterSelectPage';
import CharacterCreationPage from './pages/CharacterCreationPage';

const LoadingScreen: FC<{ message?: string }> = ({ message = 'Carregando...' }) => (
  <div className="bg-[#00171f] min-h-screen flex items-center justify-center text-[#e4d5b7] text-3xl">
    {message}
  </div>
);

const DmProtectedRoute: FC<{ children: ReactElement }> = ({ children }) => {
  const { isDmAuthenticated, currentGameId, isLoadingGame } = useGame();

  if (isLoadingGame) {
    return <LoadingScreen message="Carregando mesa..." />;
  }

  if (!currentGameId || !isDmAuthenticated) {
    return <Navigate to="/dm" replace />;
  }

  return children;
};

const PlayerProtectedRoute: FC<{ children: ReactElement }> = ({ children }) => {
  const { state, currentGameId, isLoadingGame } = useGame();

  if (isLoadingGame) {
    return <LoadingScreen message="Sincronizando com a mesa..." />;
  }

  if (!currentGameId) {
    return <Navigate to="/" replace />;
  }

  return state.activePlayerId ? children : <Navigate to="/character-select" replace />;
};

const AppContent: FC = () => {
    return (
        <HashRouter>
            <Routes>
                <Route path="/" element={<MainMenuPage />} />
                <Route path="/character-select" element={<CharacterSelectPage />} />
                <Route path="/character-create" element={<CharacterCreationPage />} />
                
                <Route 
                    path="/game" 
                    element={
                        <PlayerProtectedRoute>
                            <IndexPage />
                        </PlayerProtectedRoute>
                    } 
                />
                <Route 
                    path="/location/:locationId" 
                    element={
                        <PlayerProtectedRoute>
                            <LocationPage />
                        </PlayerProtectedRoute>
                    }
                />

                <Route path="/dm" element={<DMLoginPage />} />
                <Route 
                    path="/dm/panel" 
                    element={
                        <DmProtectedRoute>
                            <DMPanelPageNew />
                        </DmProtectedRoute>
                    } 
                />
            </Routes>
        </HashRouter>
    );
}


const App: FC = () => {
  return (
    <GameProvider>
        <AppContent />
    </GameProvider>
  );
};

export default App;
