/**
 * Layer 1: HTTP Client
 * 纯 fetch 封装，不含业务逻辑。
 * - 统一响应解包 & 错误处理
 * - JSON / FormData 自动处理
 * - AbortController 超时控制
 * - Bearer token 自动注入
 * - 401 自动 refresh（去重并发）
 */

// ---------- Token 管理 ----------

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

// ---------- 统一错误 ----------

export class ApiError extends Error {
  status: number;
  code: number;
  data: unknown;

  constructor(status: number, code: number, message: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

// ---------- 请求选项 ----------

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: object | FormData | null;
  timeout?: number; // ms，默认 15000
}

// ---------- Auto-refresh 去重 ----------

let refreshPromise: Promise<string | null> | null = null;

async function doRefresh(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) {
        setAccessToken(null);
        return null;
      }

      const json = await res.json();
      const token: string | null = json.data?.accessToken ?? null;
      setAccessToken(token);
      return token;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ---------- 核心请求函数 ----------

const DEFAULT_TIMEOUT = 15_000;

export async function httpClient<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, timeout = DEFAULT_TIMEOUT, headers: customHeaders, ...restInit } = options;

  // 构建 headers
  const headers = new Headers(customHeaders as HeadersInit);

  // Bearer token
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  // 处理 body
  let fetchBody: BodyInit | undefined;
  if (body instanceof FormData) {
    // 不设 Content-Type，浏览器自动加 boundary
    fetchBody = body;
  } else if (body != null) {
    headers.set('Content-Type', 'application/json');
    fetchBody = JSON.stringify(body);
  }

  // 超时控制
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  const doFetch = async (authHeader?: string): Promise<T> => {
    if (authHeader) {
      headers.set('Authorization', `Bearer ${authHeader}`);
    }

    try {
      const res = await fetch(`/api${path}`, {
        ...restInit,
        headers,
        body: fetchBody,
        signal: controller.signal,
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        // 后端错误格式: { statusCode, message, error } 或 { code, data, message }
        const errMsg =
          json?.message ||
          json?.error ||
          `API Error ${res.status}`;
        const errCode = json?.code ?? json?.statusCode ?? res.status;
        throw new ApiError(res.status, errCode, errMsg, json);
      }

      // 成功格式: { code: 0, data: T, message: "success" }
      return json.data as T;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ApiError(0, 0, 'Request timeout');
      }
      throw err;
    }
  };

  try {
    return await doFetch();
  } catch (err) {
    // 401 自动 refresh（refresh 自身不重试）
    if (
      err instanceof ApiError &&
      err.status === 401 &&
      !path.includes('/auth/refresh')
    ) {
      const newToken = await doRefresh();
      if (newToken) {
        return await doFetch(newToken);
      }
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
