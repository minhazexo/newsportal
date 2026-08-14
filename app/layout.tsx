import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import '../styles/globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { ScrollToTop } from '@/components/ScrollToTop'
import { AuthProvider } from '@/components/AuthProvider'

export const metadata: Metadata = {
  title: 'News Portal',
  description: 'A modern news portal built with Next.js 15',
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <AuthProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <ScrollToTop />
        </AuthProvider>
      </body>
    </html>
  )
}
