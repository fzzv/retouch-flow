'use client';

import { useState, type ReactNode } from 'react';
import AppNavbar from './_components/AppNavbar';
import AppSidebar from './_components/AppSidebar';
import CreateProjectModal from './_components/CreateProjectModal';

export default function MainLayout({ children }: { children: ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-base-200">
      <AppNavbar onCreateProjectAction={() => setCreateOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
      <CreateProjectModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
