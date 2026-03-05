'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Modal } from '@retouch-flow/ui/modal';
import { TextField } from '@retouch-flow/ui/text-field';
import { Upload } from '@retouch-flow/ui/upload';
import { useProjectsStore } from '@/stores/projects.store';

export default function CreateProjectModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations('Projects.createModal');
  const { createProject } = useProjectsStore();
  const [name, setName] = useState('');
  const [cover, setCover] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setName('');
    setCover(null);
    setPreview(null);
    setError('');
    setLoading(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileSelect = (file: File) => {
    setCover(file);
    const url = URL.createObjectURL(file);
    setPreview(url);
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setError(t('namePlaceholder'));
      return;
    }
    setLoading(true);
    try {
      await createProject({ name: name.trim(), cover: cover ?? undefined });
      handleClose();
    } catch {
      setError('Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      title={t('title')}
      onClose={handleClose}
      onCancel={handleClose}
      onOk={handleCreate}
      okText={t('create')}
      cancelText={t('cancel')}
      confirmLoading={loading}
      widthClassName="max-w-md"
    >
      <div className="flex flex-col gap-4">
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

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-base-content">{t('coverLabel')}</span>
          <Upload
            variant="dropzone"
            accept="image/jpeg,image/png"
            onFileSelect={handleFileSelect}
            hint={t('coverHint')}
          >
            {preview ? (
              <img src={preview} alt="Cover preview" className="h-32 rounded-lg object-cover" />
            ) : undefined}
          </Upload>
        </div>
      </div>
    </Modal>
  );
}
