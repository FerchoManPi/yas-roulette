import { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import type { Player } from '../models/player';

interface RouletteWheelProps {
  players: Player[];
  playedInRoundIds: string[];
  exhaustedPlayerIds: string[];
  rotationDeg: number;
  isSpinning: boolean;
  canSpin: boolean;
  spinLabel: string;
  spinningLabel: string;
  onSpin: () => void;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeArcSlice(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

function truncateName(name: string, maxLen = 10): string {
  if (name.length <= maxLen) return name;
  return `${name.slice(0, maxLen - 1)}…`;
}

export function RouletteWheel({
  players,
  playedInRoundIds,
  exhaustedPlayerIds,
  rotationDeg,
  isSpinning,
  canSpin,
  spinLabel,
  spinningLabel,
  onSpin,
}: RouletteWheelProps) {
  const slices = useMemo(() => {
    const count = players.length;
    if (count === 0) return [];
    const sliceDeg = 360 / count;
    const cx = 180;
    const cy = 180;
    const radius = 174;

    return players.map((player, idx) => {
      const startAngle = idx * sliceDeg;
      const endAngle = (idx + 1) * sliceDeg;
      const midAngle = startAngle + sliceDeg / 2;
      const labelPos = polarToCartesian(cx, cy, count <= 3 ? 98 : 114, midAngle);
      const avatarPos = polarToCartesian(cx, cy, count <= 3 ? 138 : 146, midAngle);
      const isDoneThisRound =
        playedInRoundIds.includes(player.id) || exhaustedPlayerIds.includes(player.id);

      return {
        player,
        path: describeArcSlice(cx, cy, radius, startAngle, endAngle),
        midAngle,
        labelPos,
        avatarPos,
        isDoneThisRound,
      };
    });
  }, [players, playedInRoundIds, exhaustedPlayerIds]);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Wheel Stage */}
      <div className="relative w-full max-w-[340px] sm:max-w-[460px] md:max-w-[500px] lg:max-w-[520px] aspect-square flex items-center justify-center">
        {/* Ambient Neon Halo */}
        <div
          className={`absolute inset-4 rounded-full blur-2xl transition-opacity duration-500 ${
            isSpinning
              ? 'bg-gradient-to-tr from-pink-500/45 via-purple-500/35 to-cyan-400/45 opacity-100'
              : 'bg-gradient-to-tr from-pink-500/25 via-purple-500/20 to-cyan-400/25 opacity-80'
          }`}
        />

        {/* Top Pointer */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
          <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[26px] border-t-cyan-300 drop-shadow-[0_0_10px_rgba(0,240,255,0.95)]" />
        </div>

        {/* Outer Ring */}
        <div className="relative w-full h-full rounded-full p-2 bg-gradient-to-br from-pink-500/60 via-purple-500/50 to-cyan-400/60 shadow-[0_0_35px_rgba(255,42,133,0.3)]">
          <div className="w-full h-full rounded-full bg-[#0d081c] overflow-hidden relative">
            <svg
              viewBox="0 0 360 360"
              className="w-full h-full"
              style={{
                transform: `rotate(${rotationDeg}deg)`,
                transition: isSpinning
                  ? 'transform 3.6s cubic-bezier(0.12, 0.86, 0.16, 1)'
                  : 'none',
              }}
            >
              {slices.map(({ player, path, midAngle, labelPos, avatarPos, isDoneThisRound }) => (
                <g key={player.id}>
                  <path
                    d={path}
                    fill={player.color}
                    fillOpacity={isDoneThisRound ? 0.24 : 0.88}
                    stroke="#090612"
                    strokeWidth="3"
                  />
                  {/* Subtle inner rim */}
                  <text
                    x={avatarPos.x}
                    y={avatarPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={players.length > 7 ? '15' : '19'}
                    opacity={isDoneThisRound ? 0.45 : 1}
                    transform={`rotate(${midAngle}, ${avatarPos.x}, ${avatarPos.y})`}
                  >
                    {player.avatar}
                  </text>
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill="#ffffff"
                    fontSize={players.length > 7 ? '10' : '12'}
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="central"
                    opacity={isDoneThisRound ? 0.45 : 1}
                    style={{
                      fontFamily: 'var(--font-display)',
                      textShadow: '0 1px 4px rgba(0,0,0,0.85)',
                    }}
                    transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                  >
                    {truncateName(player.name, players.length > 6 ? 8 : 11)}
                  </text>
                </g>
              ))}
              {/* Center decorative ring */}
              <circle
                cx="180"
                cy="180"
                r="42"
                fill="#090612"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="3"
              />
            </svg>

            {/* Center Spin Hub */}
            <button
              type="button"
              disabled={!canSpin || isSpinning}
              onClick={onSpin}
              className={`font-display absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center font-bold text-xs sm:text-sm tracking-wider uppercase transition-all cursor-pointer border-2 ${
                isSpinning
                  ? 'bg-purple-900/90 border-cyan-400 text-cyan-200 scale-95'
                  : canSpin
                    ? 'bg-gradient-to-br from-pink-500 to-purple-600 border-white/70 text-white shadow-[0_0_24px_rgba(255,42,133,0.75)] hover:scale-105 active:scale-95'
                    : 'bg-slate-800 border-slate-600 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Sparkles className={`w-5 h-5 mb-0.5 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>{isSpinning ? '...' : 'YAS!'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Big Accessible Spin CTA */}
      <button
        type="button"
        disabled={!canSpin || isSpinning}
        onClick={onSpin}
        className={`font-display mt-6 w-full max-w-xs py-4 px-6 rounded-2xl font-bold text-base sm:text-lg tracking-wide uppercase transition-all cursor-pointer flex items-center justify-center gap-2 ${
          isSpinning
            ? 'bg-purple-900/60 border border-cyan-400/40 text-cyan-300 cursor-wait'
            : canSpin
              ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-cyan-400 text-white shadow-[0_0_25px_rgba(255,42,133,0.5)] hover:brightness-110 active:scale-[0.98]'
              : 'bg-white/10 text-slate-400 cursor-not-allowed'
        }`}
      >
        <Sparkles className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
        <span>{isSpinning ? spinningLabel : spinLabel}</span>
      </button>
    </div>
  );
}
