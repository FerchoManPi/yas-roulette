import type { ReactNode } from 'react';
import {
  Flame,
  Gamepad2,
  Globe,
  Home,
  Layers,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SUPPORTED_LOCALES } from '../i18n';
import { useI18n } from '../i18n/useI18n';
import type { AppScreen } from '../models/game';
import { useSettingsStore } from '../store/useSettingsStore';

interface LayoutProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  children: ReactNode;
}

export function Layout({ currentScreen, onNavigate, children }: LayoutProps) {
  const { t, locale } = useI18n();
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const toggleSound = useSettingsStore((s) => s.toggleSound);

  const navItems: { id: AppScreen; label: string; icon: typeof Home }[] = [
    { id: 'menu', label: t.nav.menu, icon: Home },
    { id: 'players', label: t.nav.players, icon: Users },
    { id: 'game', label: t.nav.play, icon: Gamepad2 },
    { id: 'cards', label: t.nav.cards, icon: Layers },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 glass-panel border-b border-white/10 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 via-fuchsia-500 to-cyan-400 flex items-center justify-center shadow-[0_0_16px_rgba(255,42,133,0.55)] group-hover:scale-105 transition-transform">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-lg bg-gradient-to-r from-pink-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                {t.app.title}
              </span>
            </div>
          </button>

          {/* Tablet / Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white/5 p-1 rounded-2xl border border-white/10">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_15px_rgba(255,42,133,0.45)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Controls: Language & Sound */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-0.5">
              <Globe className="w-3.5 h-3.5 text-cyan-300 ml-2 mr-1 hidden sm:block" />
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocale(loc)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                    locale === loc
                      ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(0,240,255,0.25)]'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? t.app.soundOn : t.app.soundOff}
              title={soundEnabled ? t.app.soundOn : t.app.soundOff}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                soundEnabled
                  ? 'bg-pink-500/15 border-pink-500/40 text-pink-300 hover:bg-pink-500/25'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 md:py-8">
        {children}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 glass-panel border-t border-white/10 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'text-pink-300 bg-pink-500/15 border border-pink-500/35 shadow-[0_0_12px_rgba(255,42,133,0.25)]'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-pink-400' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
