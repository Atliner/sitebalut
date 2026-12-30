import type { APIRoute } from 'astro';
import { listProducts, insertProduct } from '../../../../lib/db';

// GET /api/admin/products — فهرست همه محصولات (حتى مخفی) برای پنل ادمین
export const GET: APIRoute = async () => {
  const products = await listProducts(false);
  return new Response(
    JSON.stringify({ ok: true, products }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};

// POST /api/admin/products — افزودن محصول جدید
export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'داده‌ها نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const slug = String(body.slug || '').trim();
  const title = String(body.title || '').trim();

  if (!slug || !title) {
    return new Response(JSON.stringify({ ok: false, error: 'slug و عنوان الزامی است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const product = {
    slug,
    title,
    subtitle: String(body.subtitle || ''),
    description: String(body.description || ''),
    category: String(body.category || 'عمده'),
    price: Number(body.price || 0),
    installment: Number(body.installment || 0),
    image: String(body.image || ''),
    gallery: JSON.stringify(body.gallery || []),
    features: JSON.stringify(body.features || []),
    sort_order: Number(body.sort_order || 0),
    is_published: Number(body.is_published || 0),
  };

  const id = await insertProduct(product);
  return new Response(
    JSON.stringify({ ok: true, product_id: id, message: 'محصول با موفقیت افزوده شد' }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
