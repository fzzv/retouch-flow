import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from '@/i18n/routing';

const intlMiddleware = createIntlMiddleware(routing);

const publicPaths = ['/', '/login'];

function isPublicPath(pathname: string): boolean {
  // 去掉 locale 前缀后判断
  const pathWithoutLocale = pathname.replace(/^\/(en|zh)/, '') || '/';
  return publicPaths.includes(pathWithoutLocale);
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const loggedIn = request.cookies.get('logged_in')?.value;

  // 先执行 intl 中间件
  const response = intlMiddleware(request);

  // 已登录用户访问登录页 → 重定向到 /projects
  if (isPublicPath(pathname) && pathname.includes('/login') && loggedIn) {
    const locale = pathname.match(/^\/(en|zh)/)?.[1] || 'en';
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/projects`;
    return NextResponse.redirect(url);
  }

  // 未登录用户访问受保护路由 → 重定向到登录页
  if (!isPublicPath(pathname) && !loggedIn) {
    const locale = pathname.match(/^\/(en|zh)/)?.[1] || 'en';
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ['/', '/(en|zh)/:path*'],
};
