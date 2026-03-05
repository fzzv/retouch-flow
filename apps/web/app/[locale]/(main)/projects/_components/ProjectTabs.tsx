'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@retouch-flow/utils';
import { LayoutGrid, List } from 'lucide-react';
import { Select } from '@retouch-flow/ui/select';
import { useProjectsStore } from '@/stores/projects.store';
import type { ProjectTab, ProjectSortBy } from '@/lib/api/projects';

const tabs: ProjectTab[] = ['all', 'recent', 'favorites', 'archived'];

export default function ProjectTabs() {
  const t = useTranslations('Projects');
  const { tab, setTab, sortBy, setSortBy, viewMode, setViewMode } = useProjectsStore();

  const sortOptions = [
    { value: 'updatedAt', label: t('sort.updatedAt') },
    { value: 'createdAt', label: t('sort.createdAt') },
    { value: 'name', label: t('sort.name') },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Tabs */}
      <div role="tablist" className="tabs tabs-box tabs-sm">
        {tabs.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            className={cn('tab', tab === key && 'tab-active')}
            onClick={() => setTab(key)}
          >
            {t(`tabs.${key}`)}
          </button>
        ))}
      </div>

      {/* Sort + View toggle */}
      <div className="flex items-center gap-2">
        <Select
          size="sm"
          options={sortOptions}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as ProjectSortBy)}
        />

        <div className="join">
          <button
            type="button"
            className={cn('btn join-item btn-sm', viewMode === 'grid' && 'btn-active')}
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            type="button"
            className={cn('btn join-item btn-sm', viewMode === 'list' && 'btn-active')}
            onClick={() => setViewMode('list')}
            aria-label="List view"
          >
            <List className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
