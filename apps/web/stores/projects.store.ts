import { create } from 'zustand';
import {
  listProjectsApi,
  createProjectApi,
  updateProjectApi,
  deleteProjectApi,
  type Project,
  type ProjectListResult,
  type ProjectTab,
  type ProjectSortBy,
  type ProjectSortOrder,
  type CreateProjectRequest,
  type UpdateProjectRequest,
} from '@/lib/api/projects';

interface ProjectsState {
  // 数据
  projects: Project[];
  total: number;
  totalPages: number;

  // 查询状态
  page: number;
  pageSize: number;
  search: string;
  tab: ProjectTab;
  sortBy: ProjectSortBy;
  sortOrder: ProjectSortOrder;

  // UI 状态
  isLoading: boolean;
  viewMode: 'grid' | 'list';

  // Actions
  fetchProjects: () => Promise<void>;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setTab: (tab: ProjectTab) => void;
  setSortBy: (sortBy: ProjectSortBy) => void;
  setSortOrder: (sortOrder: ProjectSortOrder) => void;
  setViewMode: (mode: 'grid' | 'list') => void;

  // CRUD
  createProject: (data: CreateProjectRequest) => Promise<Project>;
  updateProject: (id: string, data: UpdateProjectRequest) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
}

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  projects: [],
  total: 0,
  totalPages: 0,

  page: 1,
  pageSize: 12,
  search: '',
  tab: 'all',
  sortBy: 'updatedAt',
  sortOrder: 'desc',

  isLoading: false,
  viewMode: 'grid',

  fetchProjects: async () => {
    const { page, pageSize, search, tab, sortBy, sortOrder } = get();
    set({ isLoading: true });
    try {
      const result: ProjectListResult = await listProjectsApi({
        page,
        pageSize,
        search: search || undefined,
        tab,
        sortBy,
        sortOrder,
      });
      set({
        projects: result.items,
        total: result.total,
        totalPages: result.totalPages,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  setPage: (page) => {
    set({ page });
    get().fetchProjects();
  },

  setSearch: (search) => {
    set({ search, page: 1 });
    get().fetchProjects();
  },

  setTab: (tab) => {
    set({ tab, page: 1 });
    get().fetchProjects();
  },

  setSortBy: (sortBy) => {
    set({ sortBy, page: 1 });
    get().fetchProjects();
  },

  setSortOrder: (sortOrder) => {
    set({ sortOrder, page: 1 });
    get().fetchProjects();
  },

  setViewMode: (viewMode) => set({ viewMode }),

  createProject: async (data) => {
    const project = await createProjectApi(data);
    await get().fetchProjects();
    return project;
  },

  updateProject: async (id, data) => {
    await updateProjectApi(id, data);
    await get().fetchProjects();
  },

  deleteProject: async (id) => {
    await deleteProjectApi(id);
    const { projects, page } = get();
    // 如果删除后当前页没有数据了，回到上一页
    if (projects.length === 1 && page > 1) {
      set({ page: page - 1 });
    }
    await get().fetchProjects();
  },

  toggleFavorite: async (id) => {
    const project = get().projects.find((p) => p.id === id);
    if (!project) return;
    await updateProjectApi(id, { isFavorite: !project.isFavorite });
    await get().fetchProjects();
  },
}));
