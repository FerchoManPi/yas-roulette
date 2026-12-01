import {
  Flame,
  Gamepad2,
  Globe,
  Layers,
  Play,
  RotateCcw,
  Snowflake,
  Users,
} from 'lucide-react';
import yasLogo from '../assets/yas-roulette-logo.jpg';
import { SUPPORTED_LOCALES } from '../i18n';
import { useI18n } from '../i18n/useI18n';
import type { AppScreen } from '../models/game';
import { useCardStore } from '../store/useCardStore';
import { useGameStore } from '../store/useGameStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { getActiveDeck } from '../utils/gameEngine';

interface MenuPageProps {
  onNavigate: (screen: AppScreen) => void;
}

export function MenuPage({ onNavigate }: MenuPageProps) {
  const { t, locale, format } = useI18n();
  const players = usePlayerStore((s) => s.players);
  const cards = useCardStore((s) => s.cards);
  const includeSpicy = useSettingsStore((s) => s.includeSpicy);
  const setIncludeSpicy = useSettingsStore((s) => s.setIncludeSpicy);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const session = useGameStore((s) => s.session);
  const resetMatch = useGameStore((s) => s.resetMatch);

  const activeDeck = getActiveDeck(cards, locale, includeSpicy);
  const hasEnoughPlayers = players.length >= 2;
  const hasActiveCards = activeDeck.length > 0;
  const canPlay = hasEnoughPlayers && hasActiveCards;
  const hasMatchInProgress = session.totalTurnsPlayed > 0 && !session.isGameFinished;

  const handleNewMatch = async () => {
    await resetMatch();
    onNavigate('game');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl glass-panel border border-pink-500/35 p-6 sm:p-10 neon-box-pink">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-pink-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border border-pink-500/45 shadow-[0_0_26px_rgba(255,42,133,0.4)] shrink-0 bg-[#090612]">
            <img
              src={yasLogo}
              alt={t.app.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2.5 text-center sm:text-left">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-pink-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              {t.app.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {t.menu.heroDescription}
            </p>
          </div>
        </div>
      </section>

      {/* Spicy Mode Switch + Primary Play CTA */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Spicy Configuration */}
        <div className="rounded-3xl glass-panel border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {includeSpicy ? (
                  <Flame className="w-5 h-5 text-pink-400" />
                ) : (
                  <Snowflake className="w-5 h-5 text-cyan-300" />
                )}
                <h2 className="text-lg font-extrabold text-white">
                  {t.menu.spicyToggleTitle}
                </h2>
              </div>
              <p className="text-sm text-slate-300">
                {includeSpicy ? t.menu.spicyToggleOnDesc : t.menu.spicyToggleOffDesc}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={includeSpicy}
              onClick={() => setIncludeSpicy(!includeSpicy)}
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                includeSpicy
                  ? 'bg-gradient-to-r from-pink-500 to-fuchsia-500 shadow-[0_0_16px_rgba(255,42,133,0.6)]'
                  : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                  includeSpicy ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                includeSpicy
                  ? 'bg-pink-500/15 text-pink-300 border-pink-500/40'
                  : 'bg-cyan-400/15 text-cyan-300 border-cyan-400/40'
              }`}
            >
              {includeSpicy ? t.menu.mixedModeBadge : t.menu.softOnlyBadge}
            </span>
            <span className="text-xs text-slate-400">
              {format(t.menu.cardsSummary, { count: activeDeck.length })}
            </span>
          </div>
        </div>

        {/* Start / Resume Game Card */}
        <div className="rounded-3xl glass-panel border border-purple-500/35 p-5 sm:p-6 neon-box-purple flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-sm uppercase tracking-wider">
              <Gamepad2 className="w-4 h-4" />
              <span>{t.nav.play}</span>
            </div>
            {!hasEnoughPlayers ? (
              <p className="text-sm text-amber-300 font-medium">{t.menu.needMinPlayers}</p>
            ) : !hasActiveCards ? (
              <p className="text-sm text-amber-300 font-medium">{t.menu.needActiveCards}</p>
            ) : (
              <p className="text-sm text-slate-300">
                {format(t.menu.playersSummary, { count: players.length })} ·{' '}
                {format(t.menu.cardsSummary, { count: activeDeck.length })}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {hasMatchInProgress ? (
              <>
                <button
                  type="button"
                  disabled={!canPlay}
                  onClick={() => onNavigate('game')}
                  className="flex-1 py-3.5 px-5 rounded-2xl font-extrabold text-sm sm:text-base bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-400 text-white shadow-[0_0_20px_rgba(255,42,133,0.45)] hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{t.menu.resumeGame}</span>
                </button>
                <button
                  type="button"
                  disabled={!canPlay}
                  onClick={handleNewMatch}
                  className="py-3.5 px-4 rounded-2xl font-bold text-sm bg-white/10 border border-white/15 text-white hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.menu.newMatch}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!canPlay}
                onClick={() => onNavigate('game')}
                className="w-full py-3.5 px-5 rounded-2xl font-extrabold text-base bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-400 text-white shadow-[0_0_22px_rgba(255,42,133,0.5)] hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{t.menu.startGame}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Setup Shortcuts: Players & Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('players')}
          className="group text-left rounded-3xl glass-panel border border-cyan-400/30 hover:border-cyan-400/70 p-6 transition-all hover:neon-box-cyan cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-400/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-400/15 text-cyan-300 border border-cyan-400/30">
              {format(t.menu.playersSummary, { count: players.length })}
            </span>
          </div>
          <h3 className="text-xl font-extrabold text-white mb-1">
            {t.menu.managePlayers}
          </h3>
          <p className="text-sm text-slate-400">{t.players.subtitle}</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('cards')}
          className="group text-left rounded-3xl glass-panel border border-pink-500/30 hover:border-pink-500/70 p-6 transition-all hover:neon-box-pink cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/15 border border-pink-500/40 flex items-center justify-center text-pink-300 group-hover:scale-105 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-500/15 text-pink-300 border border-pink-500/30">
              {format(t.menu.cardsSummary, { count: activeDeck.length })}
            </span>
          </div>
          <h3 className="text-xl font-extrabold text-white mb-1">
            {t.menu.manageCards}
          </h3>
          <p className="text-sm text-slate-400">{t.cards.subtitle}</p>
        </button>
      </section>

      {/* Language Configuration Card */}
      <section className="rounded-3xl glass-panel border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-500/15 border border-purple-400/35 flex items-center justify-center text-purple-300 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white">{t.app.languageLabel}</h2>
            <p className="text-xs sm:text-sm text-slate-400">{t.app.subtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          {SUPPORTED_LOCALES.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setLocale(loc)}
              className={`py-2.5 px-5 rounded-xl text-sm font-bold transition-all cursor-pointer border ${
                locale === loc
                  ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(0,240,255,0.28)]'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              {t.app.languages[loc]}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
