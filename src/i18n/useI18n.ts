import { useMemo } from 'react';
import { getMessages, interpolate } from './index';
import { useSettingsStore } from '../store/useSettingsStore';

export function useI18n() {
  const locale = useSettingsStore((state) => state.locale);
  const messages = useMemo(() => getMessages(locale), [locale]);

  return {
    locale,
    t: messages,
    format: interpolate,
  };
}
