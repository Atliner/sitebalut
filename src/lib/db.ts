import { env } from 'cloudflare:workers';

// Row shapes
export interface Product {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  price: number;
  installment: number;
  image: string;
  gallery: string;
  features: string;
  sort_order: number;
  is_published: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  product_id: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  note: string;
  amount: number;
  status: string;
  created_at: string;
}

// D1 .all() returns D1Result { results: [...] }, .first() needs .bind() before calling

// ---------------- Products ----------------

export async function listProducts(published = true): Promise<Product[]> {
  const { DB } = env;
  const where = published ? 'WHERE is_published = 1' : '';
  const result = await DB.prepare(
    `SELECT * FROM products ${where} ORDER BY sort_order ASC, id ASC`
  ).all();
  return result.results as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { DB } = env;
  const row = await DB.prepare('SELECT * FROM products WHERE slug = ?').bind(slug).first();
  return (row as Product) ?? null;
}

export async function getProductById(id: number): Promise<Product | null> {
  const { DB } = env;
  const row = await DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return (row as Product) ?? null;
}

// ---------------- Orders ----------------

export async function createOrder(order: {
  product_id: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  note: string;
  amount: number;
}): Promise<Order> {
  const { DB } = env;
  const result = await DB.prepare(
    `INSERT INTO orders (product_id, customer_name, customer_phone, customer_email, address, note, amount)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    Number(order.product_id) || 0,
    String(order.customer_name) || '',
    String(order.customer_phone) || '',
    String(order.customer_email) || '',
    String(order.address) || '',
    String(order.note) || '',
    Number(order.amount) || 0
  ).run();
  const row = await DB.prepare('SELECT * FROM orders WHERE id = ?')
    .bind(result.meta.last_row_id)
    .first();
  return row as Order;
}

export async function listOrders(): Promise<Order[]> {
  const { DB } = env;
  const result = await DB.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  return result.results as Order[];
}

export async function updateOrderStatus(id: number, status: string): Promise<void> {
  const { DB } = env;
  await DB.prepare('UPDATE orders SET status = ? WHERE id = ?').bind(status, id).run();
}

// ---------------- Stats ----------------

export async function getStats(): Promise<{
  products: number;
  orders: number;
  pending: number;
  revenue: number;
}> {
  const { DB } = env;
  const products = (await DB.prepare('SELECT COUNT(*) AS c FROM products').first()) as { c: number };
  const orders = (await DB.prepare('SELECT COUNT(*) AS c FROM orders').first()) as { c: number };
  const pending = (await DB.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'pending'").first()) as { c: number };
  const revenue = (await DB.prepare("SELECT COALESCE(SUM(amount),0) AS s FROM orders WHERE status = 'approved'").first()) as { s: number };
  return { products: products.c, orders: orders.c, pending: pending.c, revenue: revenue.s };
}

// ---------------- Product CRUD (admin) ----------------

export async function insertProduct(p: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
  const { DB } = env;
  const result = await DB.prepare(
    `INSERT INTO products (slug, title, subtitle, description, category, price, installment, image, gallery, features, sort_order, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    String(p.slug) || '',
    String(p.title) || '',
    String(p.subtitle) || '',
    String(p.description) || '',
    String(p.category) || '',
    Number(p.price) || 0,
    Number(p.installment) || 0,
    String(p.image) || '',
    String(p.gallery) || '[]',
    String(p.features) || '[]',
    Number(p.sort_order) || 0,
    Number(p.is_published) || 0
  )
    .run();
  return Number(result.meta.last_row_id);
}

export async function updateProduct(id: number, p: Partial<Product>): Promise<void> {
  const { DB } = env;
  const fields: string[] = [];
  const values: (string | number)[] = [];
  for (const [k, v] of Object.entries(p)) {
    if (k === 'id' || k === 'created_at' || k === 'updated_at') continue;
    fields.push(`${k} = ?`);
    values.push(v as string | number);
  }
  if (fields.length === 0) return;
  await DB.prepare(`UPDATE products SET ${fields.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
    .bind(...values, id)
    .run();
}

export async function deleteProduct(id: number): Promise<void> {
  const { DB } = env;
  await DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
}
