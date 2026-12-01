'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import BackgroundVisual from './BackgroundVisual';
import Footer from './Footer';
import Navbar from './Navbar';
import ScrollManager from './ScrollManager';
import WhatsAppButton from './WhatsAppButton';

type Props = {
  children: ReactNode;
  backgroundImageAvailable: boolean;
};

export default function SiteShell({ children, backgroundImageAvailable }: Props) {
  const pathname = usePathname();
  const studioPage = /^\/categories(?:\/(?:school|college|hospital))?$/.test(pathname);

  return (
    <>
      <BackgroundVisual imageAvailable={backgroundImageAvailable} />
      <ScrollManager />
      <Navbar />
      <main className="site-main">{children}</main>
      <Footer />
      {pathname !== '/contact' && !studioPage && <WhatsAppButton />}
    </>
  );
}
