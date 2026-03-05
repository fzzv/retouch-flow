'use client';

import { useTranslations } from 'next-intl';
import { FolderOpen, Clock, Star, Archive, Tag } from 'lucide-react';
import { cn } from '@retouch-flow/utils';
import { useProjectsStore } from '@/stores/projects.store';
import type { ProjectTab } from '@/lib/api/projects';

const sidebarItems: { key: ProjectTab; icon: typeof FolderOpen }[] = [
  { key: 'all', icon: FolderOpen },
  { key: 'recent', icon: Clock },
  { key: 'favorites', icon: Star },
  { key: 'archived', icon: Archive },
];

export default function AppSidebar() {
  const t = useTranslations('Projects.sidebar');
  const { tab, setTab } = useProjectsStore();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-base-300 bg-base-100 p-4">
      {/* Workspace */}
      <div className="mb-2">
        <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-base-content/50">
          {t('workspace')}
        </h3>
        <nav className="flex flex-col gap-0.5">
          {sidebarItems.map(({ key, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                tab === key
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'text-base-content/70 hover:bg-base-200 hover:text-base-content',
              )}
            >
              <Icon className="size-4" />
              {t(key)}
            </button>
          ))}
        </nav>
      </div>

      {/* Tags placeholder */}
      <div className="mt-4">
        <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-base-content/50">
          {t('tags')}
        </h3>
        <div className="flex items-center gap-2 px-3 py-2">
          <Tag className="size-4 text-base-content/40" />
          <span className="text-xs text-base-content/40">{t('comingSoon')}</span>
        </div>
      </div>
    </aside>
  );
}
