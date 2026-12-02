'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '../lib/cart-client';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { categories } from '../../data/categories';
import { tryOnEnabled } from '../../data/features';
import { site } from '../../data/site';
import { getPhoneHref } from '../lib/site-links';
import SocialLinks from './SocialLinks';

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement | null>(null);
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const underlineRef = useRef<HTMLSpanElement | null>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const positionUnderline = useCallback((target: HTMLElement | null, immediate = false) => {
    const nav = desktopNavRef.current;
    const underline = underlineRef.current;
    if (!nav || !underline || !target) return;

    const navBounds = nav.getBoundingClientRect();
    const targetBounds = target.getBoundingClientRect();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(underline, {
      x: targetBounds.left - navBounds.left,
      width: targetBounds.width,
      autoAlpha: 1,
      duration: immediate || reducedMotion ? 0 : 0.6,
      ease: 'expo.out',
      overwrite: 'auto',
    });
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) throw new Error('Navigation header is missing.');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      const animatedItems = header.querySelectorAll<HTMLElement>('.nav-brand, .desktop-nav .nav-link, .nav-actions');
      gsap.fromTo(
        animatedItems,
        { y: -14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08, ease: 'expo.out', delay: 0.12 },
      );
    }

    let previousY = window.scrollY;
    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 40);
      if (reducedMotion || currentY <= 40) {
        setHidden(false);
      } else if (currentY - previousY > 3) {
        setHidden(true);
      } else if (previousY - currentY > 3) {
        setHidden(false);
      }
      previousY = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
    const activeItem = desktopNavRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    if (activeItem) positionUnderline(activeItem, true);
  }, [pathname, positionUnderline]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const onDropdownBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setDropdownOpen(false);
    }
  };
  const phoneHref = getPhoneHref();
  const cartCount = useCart().reduce((sum, line) => sum + line.quantity, 0);
  const menuLinks = [
    { label: site.navigation.home, href: '/' },
    { label: 'Explore categories', href: '/categories' },
    ...categories.map((category) => ({
      label: category.name,
      href: `/categories/${category.slug}`,
    })),
    ...(tryOnEnabled ? [{ label: 'Try on', href: '/tryon' }] : []),
    { label: site.navigation.about, href: '/about' },
    { label: site.navigation.contact, href: '/contact' },
  ];

  return (
    <header
      className={`site-header${scrolled ? ' site-header-scrolled' : ''}${hidden && !menuOpen ? ' site-header-hidden' : ''}`}
      ref={headerRef}
    >
      <div className="navbar-inner">
        <Link className="brand-wordmark nav-brand" href="/" aria-label={site.brand}>
          <Image src="/logos/uniform-world.svg" alt="" width={34} height={34} />
          {site.brand}
        </Link>

        <nav className="desktop-nav" aria-label={site.accessibility.mainNavigation} ref={desktopNavRef}>
          <Link
            className="nav-link"
            href="/"
            data-active={isActive(pathname, '/')}
            onMouseEnter={(event) => positionUnderline(event.currentTarget)}
          >
            {site.navigation.home}
          </Link>
          <div
            className="nav-category"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
            onFocusCapture={() => setDropdownOpen(true)}
            onBlurCapture={onDropdownBlur}
          >
            <Link
              className="nav-link"
              href="/categories"
              data-active={isActive(pathname, '/categories')}
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              onMouseEnter={(event) => positionUnderline(event.currentTarget)}
            >
              {site.navigation.categories}
            </Link>
            <div className={`nav-dropdown${dropdownOpen ? ' nav-dropdown-open' : ''}`}>
              {categories.map((category) => (
                <Link
                  href={`/categories/${category.slug}`}
                  key={category.slug}
                  className="nav-dropdown-link"
                >
                  <span className="small-label">{category.number}</span>
                  <span>{category.name}</span>
                </Link>
              ))}
            </div>
          </div>
          {tryOnEnabled && <Link
            className="nav-link"
            href="/tryon"
            data-active={isActive(pathname, '/tryon')}
            onMouseEnter={(event) => positionUnderline(event.currentTarget)}
          >
            Try on
          </Link>}
          <Link
            className="nav-link"
            href="/about"
            data-active={isActive(pathname, '/about')}
            onMouseEnter={(event) => positionUnderline(event.currentTarget)}
          >
            {site.navigation.about}
          </Link>
          <Link
            className="nav-link"
            href="/contact"
            data-active={isActive(pathname, '/contact')}
            onMouseEnter={(event) => positionUnderline(event.currentTarget)}
          >
            {site.navigation.contact}
          </Link>
          <span className="nav-underline" ref={underlineRef} aria-hidden="true" />
        </nav>

        <div className="nav-actions">
          <Link className="shop-nav-cart" href="/cart">Cart{cartCount ? ` (${cartCount})` : ''}</Link>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? site.navigation.close : site.navigation.menu}
          </button>
        </div>
      </div>

      <div
        className={`mobile-menu${menuOpen ? ' mobile-menu-open' : ''}`}
        id="mobile-menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <nav className="mobile-menu-links" aria-label={site.accessibility.mobileNavigation}>
          {menuLinks.map((link, index) => (
              <Link
                href={link.href}
                key={link.href}
                style={{ '--menu-index': index } as CSSProperties}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
          ))}
        </nav>
        <div className="mobile-menu-bottom">
          <div>
            <span className="small-label">{site.navigation.contact}</span>
            {phoneHref ? <a href={phoneHref}>{site.phone}</a> : <span>{site.phone}</span>}
          </div>
          <SocialLinks />
        </div>
      </div>
    </header>
  );
}
