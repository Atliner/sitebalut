import type { APIRoute } from 'astro';
import { listProducts } from '../../../lib/db';

// GET /api/products — فهرست محصولات منتهی‌به لندینگ (نسخة عمومی)
export const GET: APIRoute = async () => {
  const products = await listProducts(true);
  return new Response(
    JSON.stringify({ ok: true, products }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};
