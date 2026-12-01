import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import type { AppScreen } from './models/game';
import { CardsPage } from './pages/CardsPage';
import { GamePage } from './pages/GamePage';
import { MenuPage } from './pages/MenuPage';
import { PlayersPage } from './pages/PlayersPage';
import { useCardStore } from './store/useCardStore';
import { useGameStore } from './store/useGameStore';
import { usePlayerStore } from './store/usePlayerStore';
import { useSettingsStore } from './store/useSettingsStore';

export function App() {
  const [screen, setScreen] = useState<AppScreen>('menu');

  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadPlayers = usePlayerStore((s) => s.loadPlayers);
  const loadCards = useCardStore((s) => s.loadCards);
  const loadSession = useGameStore((s) => s.loadSession);

  const settingsLoaded = useSettingsStore((s) => s.isLoaded);
  const playersLoaded = usePlayerStore((s) => s.isLoaded);
  const cardsLoaded = useCardStore((s) => s.isLoaded);
  const sessionLoaded = useGameStore((s) => s.isLoaded);
  const locale = useSettingsStore((s) => s.locale);

  useEffect(() => {
    void Promise.all([loadSettings(), loadPlayers(), loadCards(), loadSession()]);
  }, [loadSettings, loadPlayers, loadCards, loadSession]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const isReady = settingsLoaded && playersLoaded && cardsLoaded && sessionLoaded;

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090612] text-pink-300 font-bold tracking-wider">
        Yas! Roulette...
      </div>
    );
  }

  return (
    <Layout currentScreen={screen} onNavigate={setScreen}>
      <div key={screen} className="animate-screen-in">
        {screen === 'menu' && <MenuPage onNavigate={setScreen} />}
        {screen === 'players' && <PlayersPage onNavigate={setScreen} />}
        {screen === 'game' && <GamePage onNavigate={setScreen} />}
        {screen === 'cards' && <CardsPage />}
      </div>
    </Layout>
  );
}

export default App;
