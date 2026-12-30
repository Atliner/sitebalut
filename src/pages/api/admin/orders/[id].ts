import type { APIRoute } from 'astro';
import { updateOrderStatus } from '../../../../lib/db';

// PATCH /api/admin/orders/[id] — تغییر وضعیت سفارش
export const PATCH: APIRoute = async ({ request, params }) => {
  const id = Number(params.id);
  if (!id) {
    return new Response(JSON.stringify({ ok: false, error: 'id نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'داده‌ها نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const valid = ['pending', 'approved', 'cancelled'];
  if (!valid.includes(body.status || '')) {
    return new Response(JSON.stringify({ ok: false, error: 'وضعیت نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  await updateOrderStatus(id, body.status);
  return new Response(
    JSON.stringify({ ok: true, message: 'وضعیت سفارش تغییر کرد' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};
