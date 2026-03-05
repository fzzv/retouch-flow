'use client';

import { useTranslations } from 'next-intl';
import { FolderOpen, SearchX } from 'lucide-react';
import { cn } from '@retouch-flow/utils';
import { useProjectsStore } from '@/stores/projects.store';
import ProjectCard from './ProjectCard';
import type { Project } from '@/lib/api/projects';

export default function ProjectGrid({
  onRename,
}: {
  onRename: (project: Project) => void;
}) {
  const t = useTranslations('Projects');
  const { projects, isLoading, search, viewMode } = useProjectsStore();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (projects.length === 0) {
    const isSearch = search.trim().length > 0;
    const icon = isSearch ? <SearchX className="size-12" /> : <FolderOpen className="size-12" />;
    const title = isSearch ? t('emptySearch.title') : t('empty.title');
    const desc = isSearch ? t('emptySearch.description') : t('empty.description');

    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-base-content/50">
        {icon}
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm">{desc}</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        viewMode === 'grid'
          ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          : 'flex flex-col gap-3',
      )}
    >
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} onRename={onRename} />
      ))}
    </div>
  );
}
