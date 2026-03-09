'use client';

import { useTranslations } from 'next-intl';
import { MoreHorizontal, Star, Archive, Trash2, Pencil, FolderOpen } from 'lucide-react';
import { cn } from '@retouch-flow/utils';
import { Dropdown } from '@retouch-flow/ui/dropdown';
import { Modal } from '@retouch-flow/ui/modal';
import { useProjectsStore } from '@/stores/projects.store';
import { useRouter } from '@/i18n/navigation';
import type { Project } from '@/lib/api/projects';

function StatusBadge({ status }: { status: Project['status'] }) {
  const t = useTranslations('Projects.status');
  const colorMap = {
    ready: 'badge-success',
    processing: 'badge-warning',
    failed: 'badge-error',
  };
  return (
    <span className={cn('badge badge-xs', colorMap[status])}>{t(status)}</span>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ProjectCard({
  project,
  onRename,
}: {
  project: Project;
  onRename: (project: Project) => void;
}) {
  const t = useTranslations('Projects');
  const { deleteProject, toggleFavorite, updateProject } = useProjectsStore();
  const router = useRouter();

  const handleOpen = () => {
    router.push(`/projects/${project.id}`);
  };

  const handleDelete = () => {
    Modal.confirm({
      title: t('deleteConfirm.title'),
      content: t('deleteConfirm.content', { name: project.name }),
      okText: t('deleteConfirm.ok'),
      cancelText: t('deleteConfirm.cancel'),
      okButtonProps: { color: 'error' },
      onOk: () => deleteProject(project.id),
    });
  };

  const menuItems = [
    {
      key: 'open',
      label: t('menu.open'),
      icon: <FolderOpen className="size-4" />,
      onSelect: handleOpen,
    },
    {
      key: 'rename',
      label: t('menu.rename'),
      icon: <Pencil className="size-4" />,
      onSelect: () => onRename(project),
    },
    {
      key: 'favorite',
      label: project.isFavorite ? t('menu.unfavorite') : t('menu.favorite'),
      icon: <Star className={cn('size-4', project.isFavorite && 'fill-current')} />,
      onSelect: () => toggleFavorite(project.id),
    },
    {
      key: 'archive',
      label: project.isArchived ? t('menu.unarchive') : t('menu.archive'),
      icon: <Archive className="size-4" />,
      onSelect: () => updateProject(project.id, { isArchived: !project.isArchived }),
    },
    { key: 'divider', type: 'divider' as const },
    {
      key: 'delete',
      label: t('menu.delete'),
      icon: <Trash2 className="size-4" />,
      danger: true,
      onSelect: handleDelete,
    },
  ];

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm transition hover:shadow-md cursor-pointer"
      onClick={handleOpen}
    >
      {/* 封面 */}
      <div className="relative aspect-video w-full overflow-hidden bg-base-300">
        {project.thumbUrl ? (
          <img
            src={`/api${project.thumbUrl}`}
            alt={project.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-base-content/30">
            <FolderOpen className="size-12" />
          </div>
        )}
        {/* 收藏标记 */}
        {project.isFavorite && (
          <Star className="absolute right-2 top-2 size-4 fill-warning text-warning" />
        )}
      </div>

      {/* 信息区 */}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-sm font-semibold text-base-content">{project.name}</h3>
          <Dropdown items={menuItems} placement="bottom-end">
            <button
              type="button"
              className="btn btn-ghost btn-xs opacity-0 transition group-hover:opacity-100"
              aria-label="Project menu"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="size-4" />
            </button>
          </Dropdown>
        </div>

        <div className="flex items-center gap-2 text-xs text-base-content/50">
          <StatusBadge status={project.status} />
          <span>{t('card.nodes', { count: project.nodeCount })}</span>
        </div>

        <p className="mt-auto text-xs text-base-content/40">
          {formatDate(project.updatedAt)}
        </p>
      </div>
    </div>
  );
}
