/**
 * Layer 2: Image Nodes API SDK
 */

import { httpClient } from '@/lib/http-client';

// ---------- Types ----------

export type ImageNodeStatus = 'pending' | 'processing' | 'done' | 'failed';
export type ImageNodeType = 'original' | 'ai_edit';

export interface ImageNode {
  id: string;
  projectId: string;
  parentId: string | null;
  type: ImageNodeType;
  status: ImageNodeStatus;
  imageUrl: string | null;
  thumbUrl: string | null;
  description: string | null;
  prompt: string | null;
  parameters: string | null;
  width: number | null;
  height: number | null;
  createdAt: string;
  updatedAt: string;
  parent?: ImageNode | null;
}

export interface CreateImageNodeRequest {
  parentId?: string;
  type?: ImageNodeType;
  description?: string;
  prompt?: string;
  parameters?: string;
  width?: number;
  height?: number;
  image?: File;
}

export interface UpdateImageNodeRequest {
  description?: string;
  status?: ImageNodeStatus;
}

// ---------- API ----------

export async function listImageNodesApi(projectId: string): Promise<ImageNode[]> {
  return httpClient<ImageNode[]>(`/projects/${projectId}/nodes`);
}

export async function getImageNodeApi(projectId: string, nodeId: string): Promise<ImageNode> {
  return httpClient<ImageNode>(`/projects/${projectId}/nodes/${nodeId}`);
}

export async function createImageNodeApi(
  projectId: string,
  data: CreateImageNodeRequest,
): Promise<ImageNode> {
  const formData = new FormData();
  if (data.parentId) formData.append('parentId', data.parentId);
  if (data.type) formData.append('type', data.type);
  if (data.description) formData.append('description', data.description);
  if (data.prompt) formData.append('prompt', data.prompt);
  if (data.parameters) formData.append('parameters', data.parameters);
  if (data.width) formData.append('width', String(data.width));
  if (data.height) formData.append('height', String(data.height));
  if (data.image) formData.append('image', data.image);

  return httpClient<ImageNode>(`/projects/${projectId}/nodes`, {
    method: 'POST',
    body: formData,
  });
}

export async function updateImageNodeApi(
  projectId: string,
  nodeId: string,
  data: UpdateImageNodeRequest,
): Promise<ImageNode> {
  return httpClient<ImageNode>(`/projects/${projectId}/nodes/${nodeId}`, {
    method: 'PATCH',
    body: data,
  });
}

export async function deleteImageNodeApi(
  projectId: string,
  nodeId: string,
): Promise<void> {
  return httpClient<void>(`/projects/${projectId}/nodes/${nodeId}`, {
    method: 'DELETE',
  });
}
