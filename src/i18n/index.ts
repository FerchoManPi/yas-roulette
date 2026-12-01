import type { Locale } from '../models/card';
import { esMessages } from './es';
import { enMessages } from './en';
import type { TranslationDictionary } from './types';

export const SUPPORTED_LOCALES: Locale[] = ['es', 'en'];

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  es: esMessages,
  en: enMessages,
};

export function getMessages(locale: Locale): TranslationDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.es;
}

export function interpolate(
  template: string,
  variables: Record<string, string | number>,
): string {
  return Object.entries(variables).reduce(
    (result, [key, value]) => result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value)),
    template,
  );
}
