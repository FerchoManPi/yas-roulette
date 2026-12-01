import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Flame,
  Layers,
  Plus,
  RotateCcw,
  Snowflake,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type { CardCategory } from '../models/card';
import { useCardStore } from '../store/useCardStore';
import { useAnimatedItems } from '../utils/useAnimatedItems';

type FilterTab = 'all' | CardCategory;

export function CardsPage() {
  const { t, locale, format } = useI18n();
  const cards = useCardStore((s) => s.cards);
  const addCard = useCardStore((s) => s.addCard);
  const toggleCard = useCardStore((s) => s.toggleCard);
  const deleteCard = useCardStore((s) => s.deleteCard);
  const resetDefaults = useCardStore((s) => s.resetDefaults);

  const { markAdded, animateRemove, getItemClass, isRemoving } =
    useAnimatedItems(deleteCard);

  const [text, setText] = useState('');
  const [category, setCategory] = useState<CardCategory>('soft');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const localeCards = useMemo(
    () => cards.filter((card) => card.locale === locale),
    [cards, locale],
  );

  const softCount = localeCards.filter((c) => c.category === 'soft').length;
  const spicyCount = localeCards.filter((c) => c.category === 'spicy').length;
  const activeCount = localeCards.filter((c) => c.enabled).length;

  const filteredCards = useMemo(() => {
    if (filter === 'all') return localeCards;
    return localeCards.filter((card) => card.category === filter);
  }, [localeCards, filter]);

  const handleInsertPlayerToken = () => {
    const token = '{player}';
    const el = textareaRef.current;
    if (!el) {
      setText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${token}`);
      return;
    }

    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const updated = text.slice(0, start) + token + text.slice(end);
    setText(updated);
    requestAnimationFrame(() => {
      el.focus();
      const nextCursor = start + token.length;
      el.setSelectionRange(nextCursor, nextCursor);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const createdId = await addCard({ text, category, locale });
    if (!createdId) {
      setErrorMsg(t.cards.emptyTextError);
      return;
    }
    markAdded(createdId);
    setText('');
    setErrorMsg(null);
  };

  const handleResetDefaults = async () => {
    if (window.confirm(t.cards.resetConfirm)) {
      await resetDefaults(locale);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Layers className="w-7 h-7 text-pink-400" />
            <span>{t.cards.title}</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">{t.cards.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-pink-500/15 text-pink-300 border border-pink-500/35">
            {format(t.cards.activeCount, {
              active: activeCount,
              total: localeCards.length,
            })}
          </span>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.cards.resetDefaults}</span>
          </button>
        </div>
      </div>

      {/* Create New Card Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl glass-panel border border-pink-500/30 p-5 sm:p-6 neon-box-pink space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-white">{t.cards.createTitle}</h2>
          <button
            type="button"
            onClick={handleInsertPlayerToken}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-400/15 hover:bg-cyan-400/25 text-cyan-300 border border-cyan-400/40 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{t.cards.insertPlayerBtn}</span>
          </button>
        </div>

        <textarea
          ref={textareaRef}
          rows={3}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder={t.cards.textPlaceholder}
          className="w-full bg-black/40 border border-white/15 focus:border-pink-400 focus:outline-none rounded-2xl px-4 py-3 text-white placeholder:text-slate-500 text-sm sm:text-base resize-none"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              {t.cards.categoryLabel}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCategory('soft')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  category === 'soft'
                    ? 'bg-cyan-400/20 text-cyan-200 border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.28)]'
                    : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                }`}
              >
                <Snowflake className="w-4 h-4" />
                <span>{t.cards.categorySoft}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory('spicy')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  category === 'spicy'
                    ? 'bg-pink-500/20 text-pink-200 border-pink-500 shadow-[0_0_12px_rgba(255,42,133,0.35)]'
                    : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                }`}
              >
                <Flame className="w-4 h-4" />
                <span>{t.cards.categorySpicy}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="py-3.5 px-6 rounded-2xl font-extrabold text-sm sm:text-base bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_18px_rgba(255,42,133,0.45)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>{t.cards.addCardButton}</span>
          </button>
        </div>

        <p className="text-xs text-slate-400">
          {errorMsg ? (
            <span className="text-pink-400 font-semibold">{errorMsg}</span>
          ) : (
            t.cards.insertPlayerHint
          )}
        </p>
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: format(t.cards.filterAll, { count: localeCards.length }) },
            { id: 'soft', label: format(t.cards.filterSoft, { count: softCount }) },
            { id: 'spicy', label: format(t.cards.filterSpicy, { count: spicyCount }) },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
              filter === tab.id
                ? 'bg-purple-500/25 text-purple-200 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Cards List */}
      {filteredCards.length === 0 ? (
        <div
          key={`empty-${filter}`}
          className="rounded-3xl glass-panel border border-dashed border-white/15 p-10 text-center text-slate-400 animate-tab-in"
        >
          {t.cards.emptyList}
        </div>
      ) : (
        <div key={filter} className="grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-tab-in">
          {filteredCards.map((card) => {
            const isSpicy = card.category === 'spicy';
            return (
              <div
                key={card.id}
                className={`rounded-2xl glass-panel border p-4 flex flex-col justify-between gap-3 transition-all duration-300 ${getItemClass(card.id)} ${
                  card.enabled
                    ? isSpicy
                      ? 'border-pink-500/35'
                      : 'border-cyan-400/30'
                    : 'border-white/10 opacity-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        isSpicy
                          ? 'bg-pink-500/15 text-pink-300 border-pink-500/40'
                          : 'bg-cyan-400/15 text-cyan-300 border-cyan-400/40'
                      }`}
                    >
                      {isSpicy ? (
                        <Flame className="w-3 h-3" />
                      ) : (
                        <Snowflake className="w-3 h-3" />
                      )}
                      {isSpicy ? t.cards.categorySpicy : t.cards.categorySoft}
                    </span>

                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 text-slate-300">
                      {card.isCustom ? t.cards.customBadge : t.cards.defaultBadge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={card.enabled}
                      aria-label={t.cards.toggleCard}
                      onClick={() => toggleCard(card.id)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        card.enabled ? 'bg-emerald-400' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                          card.enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>

                    {card.isCustom && (
                      <button
                        type="button"
                        disabled={isRemoving(card.id)}
                        onClick={() => animateRemove(card.id)}
                        aria-label={t.cards.deleteCard}
                        title={t.cards.deleteCard}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-pink-500/20 text-slate-400 hover:text-pink-300 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-100 leading-relaxed font-medium">
                  {card.text}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
