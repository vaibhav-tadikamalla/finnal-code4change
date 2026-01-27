import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/AppContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NightLight SafeRouting | Navigate Safely After Dark',
  description: 'AI-powered navigation using NASA satellite data to find the safest, well-lit routes for women.',
  keywords: ['women safety', 'navigation', 'night safety', 'safe routes', 'Vijayawada'],
  authors: [{ name: 'Team NightLight' }],
  openGraph: {
    title: 'NightLight SafeRouting',
    description: 'Navigate safely with satellite-powered lighting data',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <meta name="theme-color" content="#0a0e27" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className={`${inter.className} bg-dark-900 text-white min-h-screen`}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
