'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Button } from '@retouch-flow/ui';
import BeforeAfterSlider from './BeforeAfterSlider';

export default function HeroSection() {
  const t = useTranslations('Landing.Hero');

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pt-16">
      {/* Background gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-12">
        {/* Text content */}
        <motion.div
          className="flex flex-col items-center gap-6 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            {t('title')}{' '}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {t('titleHighlight')}
            </span>
          </h1>
          <p className="max-w-2xl text-lg text-base-content/70">{t('subtitle')}</p>
          <div className="flex gap-4">
            <Button size="lg">{t('cta')}</Button>
            <Button variant="outline" size="lg" color="custom">
              <a href="#how-it-works">{t('secondaryCta')}</a>
            </Button>
          </div>
        </motion.div>

        {/* Before/After slider */}
        <motion.div
          className="w-full max-w-2xl"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <BeforeAfterSlider />
        </motion.div>
      </div>
    </section>
  );
}
