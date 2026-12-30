import type { APIRoute } from 'astro';
import { getProductById, updateProduct, deleteProduct } from '../../../../lib/db';

// PATCH /api/admin/products/[id] — ویرایش محصول
export const PATCH: APIRoute = async ({ request, params }) => {
  const id = Number(params.id);
  if (!id) {
    return new Response(JSON.stringify({ ok: false, error: 'id نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const existing = await getProductById(id);
  if (!existing) {
    return new Response(JSON.stringify({ ok: false, error: 'محصولی با این id وجود ندارد' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'داده‌ها نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const patch: Record<string, unknown> = {};
  if (body.slug !== undefined) patch.slug = String(body.slug);
  if (body.title !== undefined) patch.title = String(body.title);
  if (body.subtitle !== undefined) patch.subtitle = String(body.subtitle);
  if (body.description !== undefined) patch.description = String(body.description);
  if (body.category !== undefined) patch.category = String(body.category);
  if (body.price !== undefined) patch.price = Number(body.price);
  if (body.installment !== undefined) patch.installment = Number(body.installment);
  if (body.image !== undefined) patch.image = String(body.image);
  if (body.gallery !== undefined) patch.gallery = JSON.stringify(body.gallery);
  if (body.features !== undefined) patch.features = JSON.stringify(body.features);
  if (body.sort_order !== undefined) patch.sort_order = Number(body.sort_order);
  if (body.is_published !== undefined) patch.is_published = Number(body.is_published);

  await updateProduct(id, patch);
  return new Response(
    JSON.stringify({ ok: true, message: 'محصول به‌روزرسانی شد' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};

// DELETE /api/admin/products/[id] — حذف محصول
export const DELETE: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (!id) {
    return new Response(JSON.stringify({ ok: false, error: 'id نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  await deleteProduct(id);
  return new Response(
    JSON.stringify({ ok: true, message: 'محصول حذف شد' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};
