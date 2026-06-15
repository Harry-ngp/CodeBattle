import type { Metadata } from 'next'
import { Navbar, Footer } from '@/components/common/Navbar'
import './globals.css'

export const metadata: Metadata = {
  title: 'CodeBattle - Real-time Competitive Programming',
  description: 'Battle other developers in real-time coding competitions with AI-powered analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-dark-950 text-dark-50">
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
