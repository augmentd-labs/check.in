import type { Metadata } from 'next'
import { Bricolage_Grotesque } from 'next/font/google'
import './globals.css'
import { ReactQueryProvider } from '@/components/providers/react-query-provider'
import { getCompany } from '@/lib/branding'

const display = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-display',
})

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany()
  return {
    title: {
      default: `check.in | ${company.name}`,
      template: `%s · ${company.name}`,
    },
    description: `Online check-in and guest portal for ${company.name}`,
    icons: { icon: '/icon.svg' },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body className="font-sans">
        <ReactQueryProvider>{children}</ReactQueryProvider>
      </body>
    </html>
  )
}
