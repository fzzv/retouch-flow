/**
 * Layer 2: Projects API SDK
 */

import { httpClient } from '@/lib/http-client';

// ---------- Types ----------

export type ProjectStatus = 'ready' | 'processing' | 'failed';

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  coverUrl: string | null;
  thumbUrl: string | null;
  isFavorite: boolean;
  isArchived: boolean;
  nodeCount: number;
  lastOperation: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectListResult {
  items: Project[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type ProjectTab = 'all' | 'recent' | 'favorites' | 'archived';
export type ProjectSortBy = 'updatedAt' | 'createdAt' | 'name';
export type ProjectSortOrder = 'asc' | 'desc';

export interface ListProjectsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  tab?: ProjectTab;
  sortBy?: ProjectSortBy;
  sortOrder?: ProjectSortOrder;
}

export interface CreateProjectRequest {
  name: string;
  cover?: File;
}

export interface UpdateProjectRequest {
  name?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  status?: ProjectStatus;
}

// ---------- API 函数 ----------

export async function listProjectsApi(params: ListProjectsParams = {}): Promise<ProjectListResult> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.pageSize) searchParams.set('pageSize', String(params.pageSize));
  if (params.search) searchParams.set('search', params.search);
  if (params.tab) searchParams.set('tab', params.tab);
  if (params.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);

  const qs = searchParams.toString();
  return httpClient<ProjectListResult>(`/projects${qs ? `?${qs}` : ''}`);
}

export async function createProjectApi(data: CreateProjectRequest): Promise<Project> {
  const formData = new FormData();
  formData.append('name', data.name);
  if (data.cover) {
    formData.append('cover', data.cover);
  }

  return httpClient<Project>('/projects', {
    method: 'POST',
    body: formData,
  });
}

export async function updateProjectApi(id: string, data: UpdateProjectRequest): Promise<Project> {
  return httpClient<Project>(`/projects/${id}`, {
    method: 'PATCH',
    body: data,
  });
}

export async function getProjectApi(id: string): Promise<Project> {
  return httpClient<Project>(`/projects/${id}`);
}

export async function deleteProjectApi(id: string): Promise<void> {
  return httpClient<void>(`/projects/${id}`, {
    method: 'DELETE',
  });
}
