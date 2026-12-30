import { verifySession, getCookie } from './lib/auth';
import { ensureDatabase } from './lib/db';

// Warm-up: به‌صورت خودکار جدول‌ها و داده‌های اولیه را در دیتابیس می‌سازد
// این لایه يجعل نیازی به اجرای دستورات manual migration ندارد.
let _dbWarmupStarted = false;

// محافظت از مسیرهای /admin — فقط کاربری که لاگین کرده باشد می‌تواند وارد شود
// (صفحه login例外 است و برای همه قابل دسترسی است)
export const onRequest = async (context, next) => {
  //首次 request: ساخت جدول‌ها و seed داده‌ها (فقط یک بار در هر instance ورکر)
  if (!_dbWarmupStarted) {
    _dbWarmupStarted = true;
    try {
      await ensureDatabase();
    } catch (e) {
      // در صورت خطای دیتابیس، به‌سرعت ادامه می‌دهیم تا request اصلی پسندیده شود
      console.error('ensureDatabase error:', e);
    }
  }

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
