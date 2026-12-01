import { useState, type FormEvent } from 'react';
import { ArrowRight, Sparkles, Trash2, UserPlus, Users } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type { AppScreen } from '../models/game';
import { useGameStore } from '../store/useGameStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { useAnimatedItems } from '../utils/useAnimatedItems';

interface PlayersPageProps {
  onNavigate: (screen: AppScreen) => void;
}

export function PlayersPage({ onNavigate }: PlayersPageProps) {
  const { t, format } = useI18n();
  const players = usePlayerStore((s) => s.players);
  const addPlayer = usePlayerStore((s) => s.addPlayer);
  const removePlayer = usePlayerStore((s) => s.removePlayer);
  const playerDrinks = useGameStore((s) => s.session.playerDrinks);

  const { markAdded, animateRemove, getItemClass, isRemoving } =
    useAnimatedItems(removePlayer);

  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await addPlayer(name);
    if (!res.ok) {
      setErrorMsg(
        res.error === 'duplicate' ? t.players.duplicateError : t.players.emptyNameError,
      );
      return;
    }
    if (res.id) {
      markAdded(res.id);
    }
    setName('');
    setErrorMsg(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Users className="w-7 h-7 text-cyan-300" />
            <span>{t.players.title}</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">{t.players.subtitle}</p>
        </div>
        <span className="self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-bold bg-cyan-400/15 text-cyan-300 border border-cyan-400/35">
          {format(t.players.totalCount, { count: players.length })}
        </span>
      </div>

      {/* Add Player Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl glass-panel border border-cyan-400/30 p-5 sm:p-6 neon-box-cyan space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={name}
            maxLength={24}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder={t.players.namePlaceholder}
            className="flex-1 bg-black/40 border border-white/15 focus:border-cyan-400 focus:outline-none rounded-2xl px-4 py-3.5 text-white placeholder:text-slate-500 text-base font-medium"
          />
          <button
            type="submit"
            className="py-3.5 px-6 rounded-2xl font-extrabold text-sm sm:text-base bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-[0_0_18px_rgba(0,240,255,0.45)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-5 h-5" />
            <span>{t.players.addButton}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {errorMsg ? (
            <span className="text-pink-400 font-semibold">{errorMsg}</span>
          ) : (
            <span className="text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              {t.players.randomAvatarHint}
            </span>
          )}
          <span className="text-slate-400">{t.players.minPlayersHint}</span>
        </div>
      </form>

      {/* Player List */}
      {players.length === 0 ? (
        <div className="rounded-3xl glass-panel border border-dashed border-white/15 p-10 text-center text-slate-400">
          {t.players.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {players.map((player) => {
            const drinks = playerDrinks[player.id] ?? 0;
            return (
              <div
                key={player.id}
                className={`rounded-2xl glass-panel border border-white/10 p-4 flex items-center justify-between gap-3 transition-all duration-300 hover:border-white/25 ${getItemClass(player.id)}`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border-2 shrink-0"
                    style={{
                      backgroundColor: `${player.color}22`,
                      borderColor: player.color,
                      boxShadow: `0 0 14px ${player.color}4D`,
                    }}
                  >
                    {player.avatar}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white text-base truncate">{player.name}</p>
                    {drinks > 0 && (
                      <p className="text-xs text-pink-300 font-semibold">
                        🥃 {format(t.players.drinksLabel, { count: drinks })}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isRemoving(player.id)}
                  onClick={() => animateRemove(player.id)}
                  aria-label={t.players.removePlayer}
                  title={t.players.removePlayer}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-pink-500/20 text-slate-400 hover:text-pink-300 border border-transparent hover:border-pink-500/40 transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Go To Game */}
      {players.length >= 2 && (
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => onNavigate('game')}
            className="w-full sm:w-auto py-3.5 px-7 rounded-2xl font-extrabold text-base bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-400 text-white shadow-[0_0_20px_rgba(255,42,133,0.45)] hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.menu.startGame}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
