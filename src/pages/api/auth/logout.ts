import type { APIRoute } from 'astro';
import { clearCookie } from '../../../lib/auth';

// POST /api/auth/logout — خروج از پنل ادمین
export const POST: APIRoute = async () => {
  return new Response(
    JSON.stringify({ ok: true, message: 'خروج موفق' }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': clearCookie(),
      },
    }
  );
};
