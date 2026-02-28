'use client';

import { useTranslations } from 'next-intl';
import {
  Wand2,
  Layers,
  Zap,
  Palette,
  History,
  Share2,
  type LucideIcon,
} from 'lucide-react';
import SectionWrapper from './SectionWrapper';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <div className="card bg-base-200/50 border border-base-content/5 transition-colors hover:border-primary/20">
      <div className="card-body gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
          <Icon className="size-6 text-primary" />
        </div>
        <h3 className="card-title text-lg">{title}</h3>
        <p className="text-sm text-base-content/70">{description}</p>
      </div>
    </div>
  );
}

export default function FeaturesSection() {
  const t = useTranslations('Landing.Features');

  const features: { icon: LucideIcon; titleKey: string; descKey: string }[] = [
    { icon: Wand2, titleKey: 'smartRetouch', descKey: 'smartRetouchDesc' },
    { icon: Layers, titleKey: 'layerEditing', descKey: 'layerEditingDesc' },
    { icon: Zap, titleKey: 'lightning', descKey: 'lightningDesc' },
    { icon: Palette, titleKey: 'colorCorrection', descKey: 'colorCorrectionDesc' },
    { icon: History, titleKey: 'versionHistory', descKey: 'versionHistoryDesc' },
    { icon: Share2, titleKey: 'easySharing', descKey: 'easySharingDesc' },
  ];

  return (
    <SectionWrapper id="features">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold sm:text-4xl">{t('title')}</h2>
          <p className="text-base-content/70">{t('subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <FeatureCard
              key={f.titleKey}
              icon={f.icon}
              title={t(f.titleKey)}
              description={t(f.descKey)}
            />
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
