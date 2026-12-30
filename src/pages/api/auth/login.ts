import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { createSession, sessionCookie } from '../../../lib/auth';

// POST /api/auth/login — ورود ادمین
export const POST: APIRoute = async ({ request }) => {
  let body: { password?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'داده‌ها نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (body.password && body.password === env.ADMIN_PASSWORD) {
    const token = await createSession();
    return new Response(
      JSON.stringify({ ok: true, message: 'ورود موفق' }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': sessionCookie(token),
        },
      }
    );
  }

  return new Response(
    JSON.stringify({ ok: false, error: 'نام کاربری یا رمز عبور اشتباه است' }),
    {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
