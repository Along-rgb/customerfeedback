import './globals.css';
import type { Metadata } from 'next';
import Providers from '@/providers/AppProviders';

export const metadata: Metadata = {
  title: 'EDL Survey ',
  description: 'Google Forms style survey builder for Lao users',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="lo">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
