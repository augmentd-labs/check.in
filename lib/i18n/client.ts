// Used by client components that receive `locale` as a prop from a server parent.
import { en } from './en'
import { sk } from './sk'

export type Locale = 'en' | 'sk'
export type Dictionary = typeof en

export function getClientDictionary(locale: Locale): Dictionary {
  return locale === 'sk' ? sk : en
}
