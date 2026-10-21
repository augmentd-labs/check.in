import type { Metadata } from 'next'
import './globals.css'
import { ReactQueryProvider } from '@/components/providers/react-query-provider'

const propertyName = process.env.NEXT_PUBLIC_PROPERTY_NAME ?? 'Guest Portal'

export const metadata: Metadata = {
  title: `Checkin — a better welcome | ${propertyName}`,
  description: `Guest portal for ${propertyName}`,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="app-body">
        <ReactQueryProvider>{children}</ReactQueryProvider>
      </body>
    </html>
  )
}
