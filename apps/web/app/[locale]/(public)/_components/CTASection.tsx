'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@retouch-flow/ui';
import SectionWrapper from './SectionWrapper';

export default function CTASection() {
  const t = useTranslations('Landing.CTA');

  return (
    <SectionWrapper>
      <div className="mx-auto max-w-3xl rounded-3xl bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 px-6 py-16 text-center sm:px-12">
        <h2 className="mb-4 text-3xl font-bold sm:text-4xl">{t('title')}</h2>
        <p className="mb-8 text-base-content/70">{t('subtitle')}</p>
        <Button size="lg">{t('cta')}</Button>
      </div>
    </SectionWrapper>
  );
}
