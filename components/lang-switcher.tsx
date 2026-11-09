'use client'

import { useRouter } from 'next/navigation'
import { setLocaleCookie } from '@/lib/i18n/actions'
import type { Locale } from '@/lib/i18n/client'

export function LangSwitcher({ locale, className }: { locale: Locale; className?: string }) {
  const router = useRouter()
  const next: Locale = locale === 'en' ? 'sk' : 'en'

  async function handleSwitch() {
    await setLocaleCookie(next)
    router.refresh()
  }

  return (
    <button
      onClick={handleSwitch}
      className={className ?? 'text-xs font-semibold tracking-wide text-stone-light hover:text-white transition-colors'}
      title={next === 'sk' ? 'Prepnúť na slovenčinu' : 'Switch to English'}
    >
      {next.toUpperCase()}
    </button>
  )
}
