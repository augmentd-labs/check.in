import type { Metadata } from 'next'
import './globals.css'
import { ReactQueryProvider } from '@/components/providers/react-query-provider'

const propertyName = process.env.NEXT_PUBLIC_PROPERTY_NAME ?? 'Atlas Apartments'

export const metadata: Metadata = {
  title: `check.in by Augmentd Labs | ${propertyName}`,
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
