import type { en } from '../locales/en';

export type Language = 'uk' | 'en';

/** `{name}` placeholders are replaced from the params. A plural message has a form per `Intl.PluralRules` category and takes its form from `count`. */
export type Message = string | ({ other: string } & Partial<Record<Intl.LDMLPluralRule, string>>);

export type MessageParams = Readonly<Record<string, string | number>>;

export type Translate = (key: MessageKey, params?: MessageParams) => string;

/** Every key is defined in `src/locales/en.ts`; the other languages must have exactly the same keys. */
export type MessageKey = keyof typeof en;
