import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Coordinates enter/exit CSS transitions for dynamic lists (cards, players)
 * so new items pop in smoothly and deleted items fade/scale out before removal.
 */
export function useAnimatedItems(
  onRemove: (id: string) => Promise<void> | void,
  exitDurationMs = 240,
) {
  const [recentIds, setRecentIds] = useState<Set<string>>(() => new Set());
  const [removingIds, setRemovingIds] = useState<Set<string>>(() => new Set());
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const markAdded = useCallback((id: string) => {
    setRecentIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    const timer = window.setTimeout(() => {
      setRecentIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 450);
    timersRef.current.push(timer);
  }, []);

  const animateRemove = useCallback(
    (id: string) => {
      setRemovingIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });

      const timer = window.setTimeout(async () => {
        try {
          await onRemove(id);
        } finally {
          setRemovingIds((prev) => {
            if (!prev.has(id)) return prev;
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        }
      }, exitDurationMs);
      timersRef.current.push(timer);
    },
    [onRemove, exitDurationMs],
  );

  const getItemClass = useCallback(
    (id: string) => {
      if (removingIds.has(id)) return 'animate-card-out pointer-events-none';
      if (recentIds.has(id)) return 'animate-card-in';
      return '';
    },
    [recentIds, removingIds],
  );

  return {
    markAdded,
    animateRemove,
    getItemClass,
    isRemoving: (id: string) => removingIds.has(id),
  };
}
