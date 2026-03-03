/**
 * Next.js Route Handler — 反向代理
 * /api/* → NestJS backend
 *
 * 浏览器 GET /api/auth/me → 此 handler → NestJS http://localhost:3000/auth/me
 */

import { NextRequest } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function handler(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const backendPath = '/' + path.join('/');
  const url = new URL(backendPath, API_URL);

  // 保留 query string
  req.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.append(key, value);
  });

  // 转发 headers（排除 host，由 fetch 自动设置）
  const headers = new Headers(req.headers);
  headers.delete('host');

  const backendRes = await fetch(url.toString(), {
    method: req.method,
    headers,
    body: req.body,
    // @ts-expect-error -- Node fetch 支持 duplex: 'half'，用于流式转发 body
    duplex: 'half',
    redirect: 'manual',
  });

  // 构建响应
  const resHeaders = new Headers();

  // 转发常规响应 headers
  const forwardHeaders = [
    'content-type',
    'cache-control',
    'etag',
    'last-modified',
  ];
  for (const name of forwardHeaders) {
    const value = backendRes.headers.get(name);
    if (value) resHeaders.set(name, value);
  }

  // 转发 Set-Cookie，并重写 Path（后端 Path=/auth/refresh → /api/auth/refresh）
  for (const cookie of backendRes.headers.getSetCookie()) {
    const rewritten = cookie.replace(
      /Path=\/auth\//gi,
      'Path=/api/auth/',
    );
    resHeaders.append('set-cookie', rewritten);
  }

  return new Response(backendRes.body, {
    status: backendRes.status,
    statusText: backendRes.statusText,
    headers: resHeaders,
  });
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
