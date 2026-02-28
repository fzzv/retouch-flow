'use client';

import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Landing.Footer');

  return (
    <footer className="border-t border-base-content/10 px-4 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="font-bold text-primary">RetouchFlow</span>
          <span className="text-sm text-base-content/50">{t('copyright')}</span>
        </div>
        <div className="flex gap-6 text-sm text-base-content/50">
          <a href="#" className="transition-colors hover:text-base-content">
            {t('privacy')}
          </a>
          <a href="#" className="transition-colors hover:text-base-content">
            {t('terms')}
          </a>
          <a href="#" className="transition-colors hover:text-base-content">
            {t('contact')}
          </a>
        </div>
      </div>
    </footer>
  );
}
