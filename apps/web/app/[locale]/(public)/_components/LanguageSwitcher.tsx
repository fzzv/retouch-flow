'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLocale = () => {
    const next = locale === 'en' ? 'zh' : 'en';
    router.replace(pathname, { locale: next });
  };

  return (
    <button
      onClick={toggleLocale}
      className="btn btn-ghost btn-sm gap-1"
      aria-label="Switch language"
    >
      <Globe className="size-4" />
      <span className="text-xs uppercase">{locale === 'en' ? '中文' : 'EN'}</span>
    </button>
  );
}
