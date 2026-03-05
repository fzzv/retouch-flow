import { create } from 'zustand';
import {
  loginApi,
  registerApi,
  refreshApi,
  logoutApi,
  getMeApi,
  type User,
  type LoginRequest,
  type RegisterRequest,
} from '@/lib/api/auth';
import { setAccessToken, getAccessToken, setOnAuthFailure } from '@/lib/http-client';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

/**
 * 清除客户端 logged_in cookie（httpOnly: false，可在前端清除）
 */
function clearLoggedInCookie() {
  document.cookie = 'logged_in=; path=/; max-age=0';
}

// ---------- 单飞锁：保证同一时刻只有一个 initialize 在执行 ----------
let initPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,

  login: async (data) => {
    set({ isLoading: true });
    try {
      const result = await loginApi(data);
      set({ user: result.user, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const result = await registerApi(data);
      set({ user: result.user, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await logoutApi();
    } finally {
      set({ user: null, isAuthenticated: false });
    }
  },

  initialize: async () => {
    // 1. 已初始化且已认证 → 直接跳过（语言切换、组件重挂载时走这里，0 请求）
    const state = useAuthStore.getState();
    if (state.isInitialized && state.isAuthenticated) {
      return;
    }

    // 2. 单飞锁：并发调用复用同一个 Promise
    if (initPromise) return initPromise;

    initPromise = (async () => {
      // 没有会话 cookie → 用户未登录，跳过
      const hasSession =
        typeof document !== 'undefined' &&
        document.cookie.includes('logged_in');

      if (!hasSession) {
        set({ user: null, isAuthenticated: false, isInitialized: true });
        return;
      }

      try {
        if (getAccessToken()) {
          // 3. access token 仍在内存 → 调 /auth/me 验证（不触发 refresh）
          //    若 token 已过期，httpClient 401 拦截会自动 refresh 后重试 me
          const user = await getMeApi();
          set({ user, isAuthenticated: true });
        } else {
          // 4. access token 不在内存（页面刷新）→ 必须 refresh 获取新 token
          //    refresh 响应已包含 user，无需再调 me
          const result = await refreshApi();
          set({ user: result.user, isAuthenticated: true });
        }
      } catch {
        setAccessToken(null);
        clearLoggedInCookie();
        set({ user: null, isAuthenticated: false });
      } finally {
        set({ isInitialized: true });
      }
    })();

    try {
      await initPromise;
    } finally {
      initPromise = null;
    }
  },
}));

// ---------- 注册 http-client 认证失败回调 ----------
// 当业务接口 401 触发 refresh 且 refresh 也失败时，直接登出
setOnAuthFailure(() => {
  clearLoggedInCookie();
  useAuthStore.setState({ user: null, isAuthenticated: false });
});
