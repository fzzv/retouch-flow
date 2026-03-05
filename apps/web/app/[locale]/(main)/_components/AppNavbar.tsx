'use client';

import { useTranslations } from 'next-intl';
import { Search, Plus, LogOut, User } from 'lucide-react';
import { Avatar } from '@retouch-flow/ui/avatar';
import { Dropdown } from '@retouch-flow/ui/dropdown';
import { Button } from '@retouch-flow/ui/button';
import LanguageSwitcher from '@/app/[locale]/(public)/_components/LanguageSwitcher';
import { useAuthStore } from '@/stores/auth.store';
import { useProjectsStore } from '@/stores/projects.store';
import { useRouter } from '@/i18n/navigation';
import { useState, useCallback } from 'react';

export default function AppNavbar({ onCreateProjectAction }: { onCreateProjectAction: () => void }) {
  const t = useTranslations('Projects');
  const { user, logout } = useAuthStore();
  const { search, setSearch } = useProjectsStore();
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(search);

  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        setSearch(searchValue);
      }
    },
    [searchValue, setSearch],
  );

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      label: t('navbar.profile'),
      icon: <User className="size-4" />,
      onSelect: () => {},
    },
    { key: 'divider', type: 'divider' as const },
    {
      key: 'logout',
      label: t('navbar.logout'),
      icon: <LogOut className="size-4" />,
      danger: true,
      onSelect: handleLogout,
    },
  ];

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-base-300 bg-base-100 px-4 lg:px-6">
      {/* 左侧: 品牌 + 搜索 */}
      <div className="flex items-center gap-4">
        <span className="text-lg font-bold text-primary">RetouchFlow</span>
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-base-content/50" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            onBlur={() => setSearch(searchValue)}
            placeholder={t('search')}
            className="input input-sm w-64 rounded-lg bg-base-200 pl-9 text-sm placeholder:text-base-content/50 focus:outline-none"
          />
        </div>
      </div>

      {/* 右侧: 新建 + 语言 + 用户 */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          color="primary"
          leftIcon={<Plus className="size-4" />}
          onClick={onCreateProjectAction}
        >
          <span className="hidden sm:inline">{t('navbar.newProject')}</span>
        </Button>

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
