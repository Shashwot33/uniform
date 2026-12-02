import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Instrument_Serif, Schibsted_Grotesk } from 'next/font/google';
import { site } from '../data/site';
import SiteShell from './components/SiteShell';
import './theme.generated.css';
import './styles.css';
import './shop.css';

export const metadata: Metadata = {
  title: `${site.brand} | Uniforms`,
  description: site.description,
  icons: { icon: '/logos/uniform-world.svg' },
};

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${schibstedGrotesk.variable}`}>
      <body id="top">
        <SiteShell>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
