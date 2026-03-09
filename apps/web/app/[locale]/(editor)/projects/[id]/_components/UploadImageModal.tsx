'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Modal } from '@retouch-flow/ui/modal';
import { Button } from '@retouch-flow/ui/button';
import { Upload } from 'lucide-react';
import { useImageNodesStore } from '@/stores/image-nodes.store';

interface UploadImageModalProps {
  open: boolean;
  projectId: string;
  onClose: () => void;
}

export default function UploadImageModal({ open, projectId, onClose }: UploadImageModalProps) {
  const t = useTranslations('ImageNodes');
  const { createNode, selectedNodeId } = useImageNodesStore();
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      const url = URL.createObjectURL(f);
      setPreview(url);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    try {
      await createNode(projectId, {
        image: file,
        parentId: selectedNodeId || undefined,
        type: 'original',
        description: description || undefined,
      });
      handleClose();
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setDescription('');
    setPreview(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={t('uploadModal.title')} footer={null}>
      <div className="space-y-4">
        {/* 文件选择区域 */}
        <div
          className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-base-300 p-6 cursor-pointer hover:border-primary transition"
          onClick={() => fileInputRef.current?.click()}
        >
          {preview ? (
            <img src={preview} alt="preview" className="max-h-48 rounded object-contain" />
          ) : (
            <>
              <Upload className="size-8 text-base-content/40" />
              <p className="text-sm text-base-content/60">{t('uploadModal.hint')}</p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* 描述 */}
        <div>
          <label className="label">
            <span className="label-text text-sm">{t('uploadModal.description')}</span>
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('uploadModal.descriptionPlaceholder')}
            className="input input-bordered w-full input-sm"
          />
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={handleClose}>
            {t('uploadModal.cancel')}
          </Button>
          <Button
            size="sm"
            color="primary"
            onClick={handleUpload}
            disabled={!file || isUploading}
          >
            {isUploading ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              t('uploadModal.upload')
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
