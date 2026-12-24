'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { NAV } from '@/content/copy';

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Pets on the Runway, home">
          <Image src="/brand/logo.png" alt="" width={52} height={52} priority />
          <span>PETS ON THE RUNWAY</span>
        </Link>
        <nav className="nav-desktop" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>{n.label}</Link>
          ))}
          <Link href="/book-transportation" className="btn btn-accent btn-sm">Book Transportation</Link>
        </nav>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav id="mobile-nav" className={`nav-mobile${open ? ' open' : ''}`} aria-label="Mobile">
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <Link className="navlink" href={n.href} aria-current={path === n.href ? 'page' : undefined}>{n.label}</Link>
            </li>
          ))}
        </ul>
        <Link href="/book-transportation" className="btn btn-accent">Book Transportation</Link>
      </nav>
    </header>
  );
}
