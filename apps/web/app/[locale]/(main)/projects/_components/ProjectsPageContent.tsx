'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useProjectsStore } from '@/stores/projects.store';
import ProjectTabs from './ProjectTabs';
import ProjectGrid from './ProjectGrid';
import ProjectPagination from './ProjectPagination';
import RenameProjectModal from './RenameProjectModal';
import type { Project } from '@/lib/api/projects';

export default function ProjectsPageContent() {
  const t = useTranslations('Projects');
  const { fetchProjects } = useProjectsStore();
  const [renameTarget, setRenameTarget] = useState<Project | null>(null);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <h1 className="text-2xl font-bold text-base-content">{t('title')}</h1>
      <ProjectTabs />
      <ProjectGrid onRename={setRenameTarget} />
      <ProjectPagination />
      <RenameProjectModal
        project={renameTarget}
        onClose={() => setRenameTarget(null)}
      />
    </div>
  );
}
