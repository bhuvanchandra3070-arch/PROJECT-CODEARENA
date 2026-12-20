import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/providers/auth-provider';
import { ToastProvider } from '@/components/ui/toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'CodeArena — Enter the Arena. Master the Code.',
    template: '%s | CodeArena',
  },
  description:
    'A futuristic cyberpunk 3D competitive programming platform for algorithmic mastery, live rated contests, Monaco coding workspaces, and global rankings.',
  applicationName: 'CodeArena',
  keywords: [
    'competitive programming',
    'algorithms',
    'coding contests',
    'developer leaderboard',
    'data structures',
    'CodeArena',
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen overflow-x-hidden bg-arena-bg bg-arena-radial font-sans text-slate-100">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
