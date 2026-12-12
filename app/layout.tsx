import type { Metadata } from 'next';
import { Mona_Sans, Commissioner, Reddit_Mono } from 'next/font/google';
import './globals.css';

const monaSans = Mona_Sans({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-mona-sans',
  display: 'swap',
});

const commissioner = Commissioner({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-commissioner',
  display: 'swap',
});

const redditMono = Reddit_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-reddit-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KAZE — Competitive FPS Streamer & Esports Creator',
  description:
    'Official homepage for KAZE, competitive Apex Legends & Valorant streamer and EU Challenger creator based in Berlin.',
  openGraph: {
    title: 'KAZE — Competitive FPS Streamer & Esports Creator',
    description:
      'Official homepage for KAZE, competitive Apex Legends & Valorant streamer and EU Challenger creator based in Berlin.',
    type: 'website',
  },
   // 👇 Add this
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: '/apple-icon.png',
    shortcut: '/favicon.ico',
  },

  twitter: {
    card: 'summary_large_image',
    title: 'KAZE — Competitive FPS Streamer & Esports Creator',
    description:
      'Official homepage for KAZE, competitive Apex Legends & Valorant streamer and EU Challenger creator based in Berlin.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`scroll-smooth dark ${monaSans.variable} ${commissioner.variable} ${redditMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary"
      >
        {children}
      </body>
    </html>
  );
}
