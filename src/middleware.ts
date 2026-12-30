import { verifySession, getCookie } from './lib/auth';

// محافظت از مسیرهای /admin — فقط کاربری که لاگین کرده باشد می‌تواند وارد شود
// (صفحه login例外 است و برای همه قابل دسترسی است)
export const onRequest = async (context, next) => {
  if (!context.url.pathname.startsWith('/admin')) {
    return next();
  }

  // صفحه لاگین برای همه قابل دسترسی است
  if (context.url.pathname === '/admin/login') {
    return next();
  }

  const cookieHeader = context.request.headers.get('cookie') || '';
  const token = getCookie(cookieHeader, 'admin_session');
  const valid = await verifySession(token);

  if (!valid) {
    return new Response(null, {
      status: 302,
      headers: { Location: '/admin/login' },
    });
  }

  return next();
};
