import 'server-only'
import { cookies } from 'next/headers'
import { en } from './en'
import { sk } from './sk'

export type Locale = 'en' | 'sk'
export type Dictionary = typeof en

export function getLocale(): Locale {
  const val = cookies().get('locale')?.value
  return val === 'sk' ? 'sk' : 'en'
}

export function getDictionary(): { dict: Dictionary; locale: Locale } {
  const locale = getLocale()
  return { dict: locale === 'sk' ? sk : en, locale }
}
