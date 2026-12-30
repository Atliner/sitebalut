import type { APIRoute } from 'astro';
import { listOrders } from '../../../../lib/db';

// GET /api/admin/orders — فهرست همه سفارشات
export const GET: APIRoute = async () => {
  const orders = await listOrders();
  return new Response(
    JSON.stringify({ ok: true, orders }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};
