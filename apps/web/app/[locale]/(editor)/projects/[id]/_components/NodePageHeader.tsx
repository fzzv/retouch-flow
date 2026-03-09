'use client';

import { useTranslations } from 'next-intl';
import { ArrowLeft, Upload, Trash2, User, LogOut } from 'lucide-react';
import { Avatar } from '@retouch-flow/ui/avatar';
import { Button } from '@retouch-flow/ui/button';
import { Dropdown } from '@retouch-flow/ui/dropdown';
import LanguageSwitcher from '@/app/[locale]/(public)/_components/LanguageSwitcher';
import { useAuthStore } from '@/stores/auth.store';
import { useImageNodesStore } from '@/stores/image-nodes.store';
import { useRouter } from '@/i18n/navigation';
import { deleteProjectApi } from '@/lib/api/projects';

interface NodePageHeaderProps {
  projectId: string;
  onUploadAction: () => void;
}

export default function NodePageHeader({ projectId, onUploadAction }: NodePageHeaderProps) {
  const t = useTranslations('ImageNodes');
  const tProjects = useTranslations('Projects');
  const { user, logout } = useAuthStore();
  const { project } = useImageNodesStore();
  const router = useRouter();

  const handleBack = () => {
    router.push('/projects');
  };

  const handleDeleteProject = async () => {
    if (!confirm(tProjects('deleteConfirm.content', { name: project?.name ?? '' }))) return;
    await deleteProjectApi(projectId);
    router.replace('/projects');
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      label: tProjects('navbar.profile'),
      icon: <User className="size-4" />,
      onSelect: () => {},
    },
    { key: 'divider', type: 'divider' as const },
    {
      key: 'logout',
      label: tProjects('navbar.logout'),
      icon: <LogOut className="size-4" />,
      danger: true,
      onSelect: handleLogout,
    },
  ];

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-base-300 bg-base-100 px-4">
      {/* 左侧 */}
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold text-primary">RetouchFlow</span>
        <div className="h-5 w-px bg-base-300" />
        <button
          type="button"
          onClick={handleBack}
          className="btn btn-ghost btn-sm gap-1"
        >
          <ArrowLeft className="size-4" />
          <span className="hidden sm:inline">{t('navbar.backToProjects')}</span>
        </button>
        {project && (
          <span className="text-sm font-medium text-base-content/70 truncate max-w-48">
            {project.name}
          </span>
        )}
      </div>

      {/* 右侧 */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          color="primary"
          leftIcon={<Upload className="size-4" />}
          onClick={onUploadAction}
        >
          <span className="hidden sm:inline">{t('navbar.uploadImage')}</span>
        </Button>

        <button
          type="button"
          onClick={handleDeleteProject}
          className="btn btn-ghost btn-sm text-error"
          title={t('navbar.deleteProject')}
        >
          <Trash2 className="size-4" />
        </button>

        <LanguageSwitcher />

        <Dropdown items={userMenuItems} placement="bottom-end">
          <button type="button" className="btn btn-ghost btn-circle btn-sm">
            <Avatar
              src={user?.avatarUrl}
              alt={user?.name ?? user?.email ?? ''}
              size="xs"
            />
          </button>
        </Dropdown>
      </div>
    </header>
  );
}
