import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Flame, GlassWater, Snowflake, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { formatCardText, type GameCard } from '../models/card';
import type { Player } from '../models/player';

interface ChallengeModalProps {
  player: Player;
  card: GameCard;
  roundNumber: number;
  onComplete: () => void;
  onDrink: () => void;
}

export function ChallengeModal({
  player,
  card,
  roundNumber,
  onComplete,
  onDrink,
}: ChallengeModalProps) {
  const { t, format } = useI18n();
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const isSpicy = card.category === 'spicy';
  const renderedText = formatCardText(card.text, player.name);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleAction = (cb: () => void) => {
    if (isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      cb();
    }, 180);
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-50 h-[100dvh] w-screen flex items-center justify-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] bg-black/75 backdrop-blur-md ${
        isClosing ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
    >
      <div
        className={`w-full max-w-lg max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto rounded-3xl p-6 sm:p-8 glass-panel border-2 relative ${
          isClosing ? 'animate-modal-out' : 'animate-modal-in'
        } ${
          isSpicy
            ? 'border-pink-500/80 shadow-[0_0_45px_rgba(255,42,133,0.45)]'
            : 'border-cyan-400/80 shadow-[0_0_45px_rgba(0,240,255,0.38)]'
        }`}
      >
        {/* Top Accent Glow */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div
            className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl ${
              isSpicy ? 'bg-pink-500/30' : 'bg-cyan-400/25'
            }`}
          />
        </div>

        {/* Player Header */}
        <div className="flex items-center justify-between gap-3 mb-6 relative">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border-2 shadow-lg"
              style={{
                backgroundColor: `${player.color}26`,
                borderColor: player.color,
                boxShadow: `0 0 20px ${player.color}66`,
              }}
            >
              {player.avatar}
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-purple-300 font-bold">
                {format(t.game.roundLabel, { round: roundNumber })}
              </p>
              <h2 className="text-2xl font-black text-white">{player.name}</h2>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border ${
              isSpicy
                ? 'bg-pink-500/20 text-pink-300 border-pink-500/50'
                : 'bg-cyan-400/20 text-cyan-300 border-cyan-400/50'
            }`}
          >
            {isSpicy ? <Flame className="w-3.5 h-3.5" /> : <Snowflake className="w-3.5 h-3.5" />}
            {isSpicy ? t.cards.categorySpicy : t.cards.categorySoft}
          </span>
        </div>

        {/* Card Text */}
        <div className="bg-black/35 border border-white/10 rounded-2xl p-6 sm:p-7 mb-7 relative">
          <p className="text-xl sm:text-2xl font-medium leading-relaxed tracking-[0.01em] text-white text-center">
            {renderedText}
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isClosing}
            onClick={() => handleAction(onComplete)}
            className="font-display py-4 px-5 rounded-2xl font-bold text-base bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.45)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            <span>{t.game.completeButton}</span>
          </button>

          <button
            type="button"
            disabled={isClosing}
            onClick={() => handleAction(onDrink)}
            className="font-display py-4 px-5 rounded-2xl font-bold text-base bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_20px_rgba(255,42,133,0.45)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <GlassWater className="w-5 h-5" />
            <span>{t.game.drinkButton}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
