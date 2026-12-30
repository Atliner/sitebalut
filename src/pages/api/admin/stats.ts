import type { APIRoute } from 'astro';
import { getStats } from '../../../lib/db';

// GET /api/admin/stats — آمار کلی فروشگاه برای داشبورد
export const GET: APIRoute = async () => {
  const stats = await getStats();
  return new Response(
    JSON.stringify({ ok: true, stats }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};
