'use client';

import { useTranslations } from 'next-intl';
import { Upload, Sparkles, Download, type LucideIcon } from 'lucide-react';
import SectionWrapper from './SectionWrapper';

interface StepProps {
  number: number;
  icon: LucideIcon;
  title: string;
  description: string;
}

function Step({ number, icon: Icon, title, description }: StepProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 ring-4 ring-base-100">
          <Icon className="size-7 text-primary" />
        </div>
        <div className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-content">
          {number}
        </div>
      </div>
      <h3 className="mt-6 text-xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-xs text-sm text-base-content/70">{description}</p>
    </div>
  );
}

export default function HowItWorksSection() {
  const t = useTranslations('Landing.HowItWorks');

  const steps: { icon: LucideIcon; titleKey: string; descKey: string }[] = [
    { icon: Upload, titleKey: 'step1Title', descKey: 'step1Desc' },
    { icon: Sparkles, titleKey: 'step2Title', descKey: 'step2Desc' },
    { icon: Download, titleKey: 'step3Title', descKey: 'step3Desc' },
  ];

  return (
    <SectionWrapper id="how-it-works" className="bg-base-200/30">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold sm:text-4xl">{t('title')}</h2>
          <p className="text-base-content/70">{t('subtitle')}</p>
        </div>
        <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-8">
          {/* Connecting line (desktop only) */}
          <div className="pointer-events-none absolute top-8 left-1/6 right-1/6 hidden lg:block">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          </div>
          {steps.map((s, i) => (
            <Step
              key={s.titleKey}
              number={i + 1}
              icon={s.icon}
              title={t(s.titleKey)}
              description={t(s.descKey)}
            />
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
