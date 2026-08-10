'use client';
import { useEffect, useState } from 'react';
import ar from '../locales/ar.json';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = ar.nav;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#home', label: t.home },
    { href: '#about', label: t.about },
    { href: '#operations', label: t.operations },
    { href: '#services', label: t.services },
    { href: '#projects', label: t.projects },
    { href: '#technology', label: t.technology },
    { href: '#sustainability', label: t.sustainability },
    { href: '#news', label: t.news },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-charcoal/95 backdrop-blur border-b border-white/10 py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full border border-gold flex items-center justify-center text-gold font-display font-bold">
            [L]
          </div>
          <span className="font-display font-bold text-lg tracking-wide">[COMPANY NAME]</span>
        </div>

        <nav className="hidden lg:flex items-center gap-7 text-sm text-gray-300">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-gold transition-colors">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <button className="text-xs text-gray-400 border border-white/20 rounded px-2 py-1 hover:border-gold hover:text-gold transition">
            AR / EN
          </button>
          <a href="#contact" className="btn-gold text-sm py-2 px-5">
            {t.contactBtn}
          </a>
        </div>

        <button className="lg:hidden text-white" onClick={() => setMobileOpen((o) => !o)} aria-label="menu">
          <div className="w-6 h-0.5 bg-white mb-1.5" />
          <div className="w-6 h-0.5 bg-white mb-1.5" />
          <div className="w-6 h-0.5 bg-white" />
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-charcoal border-t border-white/10 px-6 py-4 flex flex-col gap-4">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-gray-300 hover:text-gold" onClick={() => setMobileOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href="#contact" className="btn-gold text-center">
            {t.contactBtn}
          </a>
        </div>
      )}
    </header>
  );
}
