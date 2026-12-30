import { verifySession, getCookie } from './lib/auth';
import { ensureDatabase } from './lib/db';

// Warm-up: به‌صورت خودکار جدول‌ها و داده‌های اولیه را در دیتابیس می‌سازد
// این لایه يجعل نیازی به اجرای دستورات manual migration ندارد.
// توجه: در ورکر، هر request ممکن است در isolate متفاوت اجرا شود،
// इसलिए ensureDatabase() ممکن است چندین بار اجرا شود — INSERT OR IGNORE
// این رقابت را حل می‌کند.
let _dbWarmupPromise: Promise<void> | null = null;

function warmupDatabase(): Promise<void> {
  if (!_dbWarmupPromise) {
    _dbWarmupPromise = ensureDatabase()
      .then(() => { /* success */ })
      .catch((e) => {
        console.error('ensureDatabase error:', e);
        // reset so a later request can try again
        _dbWarmupPromise = null;
      });
  }
  return _dbWarmupPromise;
}

// محافظت از مسیرهای /admin — فقط کاربری که لاگین کرده باشد می‌تواند وارد شود
// (صفحه login例外 است و برای همه قابل دسترسی است)
export const onRequest = async (context, next) => {
  // wait for database warm-up before handling the request
  await warmupDatabase();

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
