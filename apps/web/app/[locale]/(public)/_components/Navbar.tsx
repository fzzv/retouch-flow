'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@retouch-flow/utils';
import { Button } from '@retouch-flow/ui';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const t = useTranslations('Landing.Navbar');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        'fixed top-0 right-0 left-0 z-50 transition-all duration-300',
        scrolled
          ? 'border-b border-base-content/10 bg-base-100/80 backdrop-blur-lg'
          : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <a href="#" className="text-xl font-bold text-primary">
          RetouchFlow
        </a>

        {/* Nav Links (hidden on mobile) */}
        <div className="hidden items-center gap-6 md:flex">
          <a
            href="#features"
            className="text-sm text-base-content/70 transition-colors hover:text-base-content"
          >
            {t('features')}
          </a>
          <a
            href="#how-it-works"
            className="text-sm text-base-content/70 transition-colors hover:text-base-content"
          >
            {t('howItWorks')}
          </a>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button variant="ghost" size="sm">
            {t('login')}
          </Button>
          <Button size="sm">{t('getStarted')}</Button>
        </div>
      </div>
    </nav>
  );
}
