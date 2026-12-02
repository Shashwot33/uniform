'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import BackgroundVisual from './BackgroundVisual';
import Footer from './Footer';
import Navbar from './Navbar';
import ScrollManager from './ScrollManager';
import WhatsAppButton from './WhatsAppButton';
import AtelierChrome from './AtelierChrome';

type Props = {
  children: ReactNode;
};

export default function SiteShell({ children }: Props) {
  const pathname = usePathname();
  const studioPage = /^\/categories(?:\/(?:school|college|hospital))?$/.test(pathname);

  return (
    <>
      <BackgroundVisual />
      <ScrollManager />
      <AtelierChrome pathname={pathname} />
      <Navbar />
      <main className="site-main">{children}</main>
      <Footer />
      {pathname !== '/contact' && !studioPage && <WhatsAppButton />}
    </>
  );
}
