import { getDictionary } from '@/lib/i18n'
import GuestsClient from './guests-client'

export default function GuestsPage() {
  const { dict, locale } = getDictionary()
  return <GuestsClient dict={dict} locale={locale} />
}
