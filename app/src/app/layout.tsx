import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { AppWalletProvider } from '../components/WalletProvider'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { NetworkStatus } from '../components/NetworkStatus'
import { GlobalErrorHandler } from '../components/GlobalErrorHandler'
import { SecurityProvider } from '../components/SecurityProvider'
import { SecurityAlerts } from '../components/SecurityAlerts'
import { ThemeProvider } from '../components/ThemeProvider'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'MemeCoin Casino',
  description: 'Provably fair decentralized casino on Solana',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} bg-gray-900 text-white min-h-screen`}>
        <ThemeProvider defaultTheme="dark">
          <ErrorBoundary showReload={true}>
            <GlobalErrorHandler />
            <AppWalletProvider>
              <SecurityProvider>
                <SecurityAlerts />
                <NetworkStatus />
                <div className="min-h-screen">
                  {children}
                </div>
              </SecurityProvider>
            </AppWalletProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  )
}