import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  Home,
  Layers,
  RotateCcw,
  Snowflake,
  Trophy,
  Users,
} from 'lucide-react';
import { ChallengeModal } from '../components/ChallengeModal';
import { RouletteWheel } from '../components/RouletteWheel';
import { useI18n } from '../i18n/useI18n';
import type { AppScreen } from '../models/game';
import { useCardStore } from '../store/useCardStore';
import { useGameStore } from '../store/useGameStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { useSettingsStore } from '../store/useSettingsStore';
import {
  getActiveDeck,
  getRemainingTotalTurns,
  getUnseenCardsForPlayer,
} from '../utils/gameEngine';
import { computeNextWheelRotation } from '../utils/gameEngine';
import { playRevealSound, playTickSound, triggerHaptic } from '../utils/sound';

interface GamePageProps {
  onNavigate: (screen: AppScreen) => void;
}

export function GamePage({ onNavigate }: GamePageProps) {
  const { t, locale, format } = useI18n();
  const players = usePlayerStore((s) => s.players);
  const cards = useCardStore((s) => s.cards);
  const includeSpicy = useSettingsStore((s) => s.includeSpicy);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const setIncludeSpicy = useSettingsStore((s) => s.setIncludeSpicy);

  const session = useGameStore((s) => s.session);
  const isSpinning = useGameStore((s) => s.isSpinning);
  const justStartedRound = useGameStore((s) => s.justStartedRound);
  const setSpinning = useGameStore((s) => s.setSpinning);
  const clearRoundNotice = useGameStore((s) => s.clearRoundNotice);
  const prepareSpin = useGameStore((s) => s.prepareSpin);
  const commitSpinResult = useGameStore((s) => s.commitSpinResult);
  const resolveTurn = useGameStore((s) => s.resolveTurn);
  const markGameFinished = useGameStore((s) => s.markGameFinished);
  const resetMatch = useGameStore((s) => s.resetMatch);

  const [rotationDeg, setRotationDeg] = useState(0);
  const spinTimeoutRef = useRef<number | null>(null);
  const tickTimeoutsRef = useRef<number[]>([]);

  const clearTimers = () => {
    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    tickTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    tickTimeoutsRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      setSpinning(false);
    };
  }, [setSpinning]);

  const activeDeck = useMemo(
    () => getActiveDeck(cards, locale, includeSpicy),
    [cards, locale, includeSpicy],
  );

  const remainingTotalTurns = useMemo(
    () => getRemainingTotalTurns(players, activeDeck, session.seenByPlayerMap),
    [players, activeDeck, session.seenByPlayerMap],
  );

  const exhaustedPlayerIds = useMemo(
    () =>
      players
        .filter(
          (p) =>
            getUnseenCardsForPlayer(p.id, activeDeck, session.seenByPlayerMap).length === 0,
        )
        .map((p) => p.id),
    [players, activeDeck, session.seenByPlayerMap],
  );

  const activePlayer = useMemo(
    () => players.find((p) => p.id === session.currentPlayerId) ?? null,
    [players, session.currentPlayerId],
  );

  const activeCard = useMemo(
    () => cards.find((c) => c.id === session.currentCardId) ?? null,
    [cards, session.currentCardId],
  );

  const doneInRoundCount = players.filter((p) =>
    session.playedInCurrentRound.includes(p.id),
  ).length;

  const isDeckExhausted =
    players.length >= 2 &&
    activeDeck.length > 0 &&
    !activeCard &&
    !isSpinning &&
    (session.isGameFinished || remainingTotalTurns === 0);

  const handleSpin = () => {
    if (isSpinning || activeCard || players.length < 2 || activeDeck.length === 0) {
      return;
    }

    const selection = prepareSpin(players, activeDeck);
    if (!selection) {
      markGameFinished();
      return;
    }

    clearRoundNotice();
    clearTimers();
    setSpinning(true);
    triggerHaptic(20);

    const nextRotation = computeNextWheelRotation(
      rotationDeg,
      selection.playerIndex,
      players.length,
    );
    setRotationDeg(nextRotation);

    // Schedule decelerating tick sounds during the 3.6s spin
    const tickMoments = [
      100, 220, 350, 490, 640, 810, 1000, 1210, 1450, 1720, 2030, 2380, 2780, 3220,
    ];
    tickTimeoutsRef.current = tickMoments.map((ms, idx) =>
      window.setTimeout(() => {
        playTickSound(soundEnabled, 1.15 - idx * 0.025);
      }, ms),
    );

    spinTimeoutRef.current = window.setTimeout(async () => {
      const drawn = await commitSpinResult(selection, activeDeck, players);
      if (drawn) {
        playRevealSound(soundEnabled, drawn.category === 'spicy');
        triggerHaptic([35, 45, 55]);
      }
    }, 3650);
  };

  const handleTurnAction = async (action: 'done' | 'drink') => {
    triggerHaptic(15);
    await resolveTurn(action, players, activeDeck);
  };

  // Guard 1: Minimum 2 players
  if (players.length < 2) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl glass-panel border border-cyan-400/35 p-8 text-center space-y-5 neon-box-cyan">
        <div className="w-16 h-16 rounded-2xl bg-cyan-400/15 border border-cyan-400/40 flex items-center justify-center mx-auto text-cyan-300">
          <Users className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-white">{t.game.needMorePlayers}</h2>
        <button
          type="button"
          onClick={() => onNavigate('players')}
          className="w-full py-3.5 px-6 rounded-2xl font-extrabold bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.45)] cursor-pointer"
        >
          {t.game.goConfigurePlayers}
        </button>
      </div>
    );
  }

  // Guard 2: No active cards
  if (activeDeck.length === 0) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl glass-panel border border-pink-500/35 p-8 text-center space-y-5 neon-box-pink">
        <div className="w-16 h-16 rounded-2xl bg-pink-500/15 border border-pink-500/40 flex items-center justify-center mx-auto text-pink-300">
          <Layers className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-white">{t.game.noCardsForMode}</h2>
        <button
          type="button"
          onClick={() => onNavigate('cards')}
          className="w-full py-3.5 px-6 rounded-2xl font-extrabold bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_20px_rgba(255,42,133,0.45)] cursor-pointer"
        >
          {t.game.goConfigureCards}
        </button>
      </div>
    );
  }

  // Screen 3: Game Finished (All players saw all questions)
  if (isDeckExhausted) {
    const sortedScoreboard = [...players].sort(
      (a, b) => (session.playerDrinks[b.id] ?? 0) - (session.playerDrinks[a.id] ?? 0),
    );

    return (
      <div className="max-w-2xl mx-auto rounded-3xl glass-panel border border-pink-500/45 p-6 sm:p-10 neon-box-pink space-y-6 text-center">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-500 to-cyan-400 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(255,42,133,0.6)]">
          <Trophy className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            {t.game.finishedTitle}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-md mx-auto">
            {t.game.finishedSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="bg-black/35 border border-white/10 rounded-2xl p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">
              {t.game.totalTurnsStat}
            </p>
            <p className="text-2xl font-black text-cyan-300 mt-1">
              {session.totalTurnsPlayed}
            </p>
          </div>
          <div className="bg-black/35 border border-white/10 rounded-2xl p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">
              {t.game.roundsPlayedStat}
            </p>
            <p className="text-2xl font-black text-pink-400 mt-1">
              {session.roundNumber}
            </p>
          </div>
        </div>

        <div className="text-left space-y-2.5 bg-black/30 border border-white/10 rounded-2xl p-4 sm:p-5">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300 mb-2">
            {t.game.scoreboardTitle}
          </h3>
          {sortedScoreboard.map((player) => (
            <div
              key={player.id}
              className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/5"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xl">{player.avatar}</span>
                <span className="font-bold text-white">{player.name}</span>
              </div>
              <span className="text-sm font-extrabold text-pink-300">
                🥃 {format(t.players.drinksLabel, { count: session.playerDrinks[player.id] ?? 0 })}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={resetMatch}
            className="py-4 px-6 rounded-2xl font-extrabold bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-400 text-white shadow-[0_0_22px_rgba(255,42,133,0.45)] hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{t.game.playAgain}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="py-4 px-6 rounded-2xl font-bold bg-white/10 border border-white/15 text-white hover:bg-white/15 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>{t.game.backHome}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl glass-panel border border-white/10 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3.5 py-1 rounded-full text-xs sm:text-sm font-black uppercase tracking-wider bg-purple-500/25 text-purple-200 border border-purple-400/45">
            {format(t.game.roundLabel, { round: session.roundNumber })}
          </span>
          <span className="text-xs sm:text-sm text-slate-300 font-semibold">
            {format(t.game.roundProgress, {
              done: doneInRoundCount,
              total: players.length,
            })}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => setIncludeSpicy(!includeSpicy)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 cursor-pointer ${
              includeSpicy
                ? 'bg-pink-500/20 text-pink-300 border-pink-500/45'
                : 'bg-cyan-400/15 text-cyan-300 border-cyan-400/40'
            }`}
          >
            {includeSpicy ? (
              <Flame className="w-3.5 h-3.5" />
            ) : (
              <Snowflake className="w-3.5 h-3.5" />
            )}
            <span>{includeSpicy ? t.game.spicyModeOn : t.game.spicyModeOff}</span>
          </button>

          <button
            type="button"
            disabled={isSpinning}
            onClick={resetMatch}
            title={t.game.resetMatch}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.game.resetMatch}</span>
          </button>
        </div>
      </div>

      {/* Round Restarted Banner */}
      {justStartedRound && (
        <div className="rounded-2xl bg-gradient-to-r from-cyan-400/20 via-purple-500/20 to-pink-500/20 border border-cyan-400/45 px-4 py-2.5 text-center text-sm font-bold text-cyan-200">
          ✨ {format(t.game.roundRestartedNotice, { round: justStartedRound })}
        </div>
      )}

      {/* Main Responsive Arena (Phone stacked, iPad/Desktop side-by-side) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Roulette Column */}
        <div className="lg:col-span-7 rounded-3xl glass-panel border border-white/10 p-4 sm:p-6 flex flex-col items-center">
          <p className="text-xs sm:text-sm text-slate-300 font-medium mb-4 text-center">
            {t.game.readyToSpin}
          </p>

          <RouletteWheel
            players={players}
            playedInRoundIds={session.playedInCurrentRound}
            exhaustedPlayerIds={exhaustedPlayerIds}
            rotationDeg={rotationDeg}
            isSpinning={isSpinning}
            canSpin={!activeCard && remainingTotalTurns > 0}
            spinLabel={t.game.spinButton}
            spinningLabel={t.game.spinningButton}
            onSpin={handleSpin}
          />

          <p className="mt-4 text-xs text-slate-400 text-center">
            {format(t.game.remainingCardsGlobal, { remaining: remainingTotalTurns })}
          </p>
        </div>

        {/* Round Roster & Drinks Column */}
        <div className="lg:col-span-5 rounded-3xl glass-panel border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-300" />
              <span>{t.players.title}</span>
            </h2>
            <span className="text-xs text-slate-400 font-semibold">
              {format(t.game.roundLabel, { round: session.roundNumber })}
            </span>
          </div>

          <div className="space-y-2.5">
            {players.map((player) => {
              const playedThisRound = session.playedInCurrentRound.includes(player.id);
              const drinks = session.playerDrinks[player.id] ?? 0;
              const unseenLeft = getUnseenCardsForPlayer(
                player.id,
                activeDeck,
                session.seenByPlayerMap,
              ).length;

              return (
                <div
                  key={player.id}
                  className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all ${
                    playedThisRound
                      ? 'bg-white/[0.03] border-white/10 opacity-65'
                      : 'bg-white/[0.07] border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border shrink-0"
                      style={{
                        backgroundColor: `${player.color}22`,
                        borderColor: player.color,
                      }}
                    >
                      {player.avatar}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-white truncate">{player.name}</p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        {playedThisRound ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>{t.game.alreadyPlayedRound}</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 text-cyan-300" />
                            <span>{t.game.pendingRound}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-pink-300 bg-pink-500/10 border border-pink-500/25 px-2.5 py-1 rounded-lg">
                      🥃 {drinks}
                    </span>
                    <span
                      className="text-[11px] font-bold text-slate-400 bg-white/5 px-2 py-1 rounded-lg"
                      title="Unseen cards left"
                    >
                      {unseenLeft}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Challenge Spotlight Modal */}
      {activePlayer && activeCard && (
        <ChallengeModal
          player={activePlayer}
          card={activeCard}
          roundNumber={session.roundNumber}
          onComplete={() => handleTurnAction('done')}
          onDrink={() => handleTurnAction('drink')}
        />
      )}
    </div>
  );
}
