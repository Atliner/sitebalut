import type { APIRoute } from 'astro';
import { createOrder, getProductBySlug } from '../../../lib/db';

// POST /api/orders — ثبت درخواست سفارش از صفحه لندینگ محصول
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

  const slug = String(body.product_slug || '').trim();
  const customer_name = String(body.customer_name || '').trim();
  const customer_phone = String(body.customer_phone || '').trim();
  const customer_email = String(body.customer_email || '').trim();
  const address = String(body.address || '').trim();
  const note = String(body.note || '').trim();

  if (!customer_name || !customer_phone) {
    return new Response(JSON.stringify({ ok: false, error: 'نام و شماره تلفن الزامی است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const product = await getProductBySlug(slug);
  if (!product) {
    return new Response(JSON.stringify({ ok: false, error: 'محصول نامعتبر است' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const order = await createOrder({
    product_id: product.id,
    customer_name,
    customer_phone,
    customer_email,
    address,
    note,
    amount: product.installment || 0,
  });

  return new Response(
    JSON.stringify({ ok: true, order_id: order.id, message: 'درخواست با موفقیت ثبت شد' }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
