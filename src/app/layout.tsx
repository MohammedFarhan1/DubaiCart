import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'DubaiCart — Your Trusted Marketplace in Dubai',
    template: '%s | DubaiCart',
  },
  description:
    'Shop premium products from verified Dubai sellers. Electronics, Fashion, Home & more with fast UAE delivery.',
  keywords: ['Dubai', 'marketplace', 'shopping', 'UAE', 'online store', 'luxury'],
  authors: [{ name: 'DubaiCart' }],
  creator: 'DubaiCart',
  openGraph: {
    type: 'website',
    locale: 'en_AE',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'DubaiCart',
    title: 'DubaiCart — Your Trusted Marketplace in Dubai',
    description:
      'Shop premium products from verified Dubai sellers. Electronics, Fashion, Home & more.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DubaiCart',
    description: 'Your Trusted Marketplace in Dubai',
  },
  icons: {
    icon:  '/logo.png',
    apple: '/logo.png',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: '#D4AF37',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#111827',
              color: '#fff',
              border: '1px solid rgba(212,175,55,0.3)',
              borderRadius: '12px',
            },
          }}
        />
      </body>
    </html>
  )
}
