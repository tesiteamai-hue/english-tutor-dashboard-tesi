import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'English Tutor | La tua Dashboard',
  description: 'Traccia i tuoi progressi, ricevi esercizi e suggerimenti personalizzati',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  )
}
