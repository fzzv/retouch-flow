'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Modal } from '@retouch-flow/ui/modal';
import { TextField } from '@retouch-flow/ui/text-field';
import { useProjectsStore } from '@/stores/projects.store';
import type { Project } from '@/lib/api/projects';

export default function RenameProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const t = useTranslations('Projects.renameModal');
  const { updateProject } = useProjectsStore();
  const [name, setName] = useState(project?.name ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleOk = async () => {
    if (!name.trim() || !project) {
      setError(t('namePlaceholder'));
      return;
    }
    setLoading(true);
    try {
      await updateProject(project.id, { name: name.trim() });
      onClose();
    } catch {
      setError('Failed to rename');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={!!project}
      title={t('title')}
      onClose={onClose}
      onCancel={onClose}
      onOk={handleOk}
      okText={t('ok')}
      cancelText={t('cancel')}
      confirmLoading={loading}
      widthClassName="max-w-sm"
    >
      <TextField
        label={t('nameLabel')}
        placeholder={t('namePlaceholder')}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError('');
        }}
        error={error}
        autoFocus
      />
    </Modal>
  );
}
