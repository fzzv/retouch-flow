import { create } from 'zustand';
import {
  listImageNodesApi,
  createImageNodeApi,
  updateImageNodeApi,
  deleteImageNodeApi,
  type ImageNode,
  type CreateImageNodeRequest,
  type UpdateImageNodeRequest,
} from '@/lib/api/image-nodes';
import type { Project } from '@/lib/api/projects';

interface ImageNodesState {
  // 数据
  project: Project | null;
  nodes: ImageNode[];
  selectedNodeId: string | null;
  isLoading: boolean;

  // Computed
  selectedNode: () => ImageNode | null;

  // Actions
  setProject: (project: Project) => void;
  fetchNodes: (projectId: string) => Promise<void>;
  selectNode: (nodeId: string | null) => void;
  createNode: (projectId: string, data: CreateImageNodeRequest) => Promise<ImageNode>;
  updateNode: (projectId: string, nodeId: string, data: UpdateImageNodeRequest) => Promise<void>;
  deleteNode: (projectId: string, nodeId: string) => Promise<void>;
  updateNodeInStore: (node: ImageNode) => void;
  addNodeToStore: (node: ImageNode) => void;
  removeNodeFromStore: (nodeId: string) => void;
}

export const useImageNodesStore = create<ImageNodesState>((set, get) => ({
  project: null,
  nodes: [],
  selectedNodeId: null,
  isLoading: false,

  selectedNode: () => {
    const { nodes, selectedNodeId } = get();
    return nodes.find((n) => n.id === selectedNodeId) ?? null;
  },

  setProject: (project) => set({ project }),

  fetchNodes: async (projectId) => {
    set({ isLoading: true });
    try {
      const nodes = await listImageNodesApi(projectId);
      set({ nodes });
    } finally {
      set({ isLoading: false });
    }
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  createNode: async (projectId, data) => {
    const node = await createImageNodeApi(projectId, data);
    set((state) => ({ nodes: [...state.nodes, node] }));
    return node;
  },

  updateNode: async (projectId, nodeId, data) => {
    const node = await updateImageNodeApi(projectId, nodeId, data);
    set((state) => ({
      nodes: state.nodes.map((n) => (n.id === nodeId ? { ...n, ...node } : n)),
    }));
  },

  deleteNode: async (projectId, nodeId) => {
    await deleteImageNodeApi(projectId, nodeId);
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    }));
  },

  updateNodeInStore: (node) => {
    set((state) => ({
      nodes: state.nodes.map((n) => (n.id === node.id ? { ...n, ...node } : n)),
    }));
  },

  addNodeToStore: (node) => {
    set((state) => {
      if (state.nodes.find((n) => n.id === node.id)) {
        return { nodes: state.nodes.map((n) => (n.id === node.id ? node : n)) };
      }
      return { nodes: [...state.nodes, node] };
    });
  },

  removeNodeFromStore: (nodeId) => {
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    }));
  },
}));
