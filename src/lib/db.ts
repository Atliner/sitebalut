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

// ============================================================================
// Auto-migration: creates tables and seeds data on first use
// This runs inside the Worker — no external command needed.
// ============================================================================

let _dbInitialized = false;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS products (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  slug          TEXT    NOT NULL UNIQUE,
  title         TEXT    NOT NULL,
  subtitle      TEXT    NOT NULL DEFAULT '',
  description   TEXT    NOT NULL DEFAULT '',
  category      TEXT    NOT NULL DEFAULT 'عمده',
  price         REAL    NOT NULL DEFAULT 0,
  installment   REAL    NOT NULL DEFAULT 0,
  image         TEXT    NOT NULL DEFAULT '',
  gallery       TEXT    NOT NULL DEFAULT '[]',
  features      TEXT    NOT NULL DEFAULT '[]',
  sort_order    INTEGER NOT NULL DEFAULT 0,
  is_published  INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id     INTEGER NOT NULL,
  customer_name  TEXT    NOT NULL DEFAULT '',
  customer_phone TEXT    NOT NULL DEFAULT '',
  customer_email TEXT    NOT NULL DEFAULT '',
  address        TEXT    NOT NULL DEFAULT '',
  note           TEXT    NOT NULL DEFAULT '',
  amount         REAL    NOT NULL DEFAULT 0,
  status         TEXT    NOT NULL DEFAULT 'pending',
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_published ON products(is_published);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_product ON orders(product_id);
`;

const SEED_PRODUCTS = [
  {
    slug: 'چاپ-روی-لیوان',
    title: 'چاپ روی لیوان',
    subtitle: 'لیوان‌های تبلیغاتی و هدیه با چاپ باکیفیت و رنگ‌پردازی دقیق',
    description: 'لیوان‌های سفارشی با چاپ روتالی و دیجیتال رومیزی بهترین راه برای تبلیغات برند، هدیه‌های تبلیغاتی یا فروشگاهی است. ما روی تمام مدل‌های لیوان — از لیوان یک‌بارمصرف تا لیوان استیل و دوجداره — چاپ باکیفیت انجام می‌دهیم. طراحی طرح و پیش‌نمونه رایگان قبل از تولید در صورت نیاز، لایه‌ی شفاف و مقاوم از رنگ‌های بادوام بر روی سطح لیوان می‌نشیند و مشکل شستشو در ماشین ظرفشویی را ندارد.',
    category: 'لیوان',
    price: 4500,
    installment: 1500,
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1494049629022-444e26772501?auto=format&fit=crop&w=800&q=80',
    ]),
    features: JSON.stringify(['چاپ رنگ‌دهی کامل', 'مناطق چاپ سفارشی', 'پیش‌نمونه رایگان', 'تا ۷ روز تحویل']),
    sort_order: 10,
    is_published: 1,
  },
  {
    slug: 'چاپ-روی-لباس',
    title: 'چاپ روی لباس',
    subtitle: 'تیشرت، هودی و بلوز با چاپ دائمی و رنگ‌پردازی حرفه‌ای',
    description: 'چاپ روی لباس برای تبلیغات، تیم‌ها و برندهای پوشاک نیازمند خروجی دائمی و بادوام است. ما چاپ سیلک‌اسکرین، دیجیتال و اتوپروفایل را روی تیشرتها، هودی‌ها، آستین‌بلوز و لوازم تبلیغاتی انجام می‌دهیم. کیفیت نخ، شستشو و رنگ‌پردازی در دمای کنترل‌شده به‌گونه‌ای است که بعد از چندین شستشو هم رنگ از بین نرود.',
    category: 'لباس',
    price: 6500,
    installment: 2200,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80',
    ]),
    features: JSON.stringify(['چاپ سیلک‌اسکرین و دیجیتال', 'طرح بر اساس اندازه لباس', 'رنگ‌های پایدار در شستشو', 'طرح‌های نامحدود']),
    sort_order: 20,
    is_published: 1,
  },
  {
    slug: 'چاپ-بنر',
    title: 'چاپ بنر و تابلو',
    subtitle: 'بنرهای تبلیغاتی، بیلبورد و تابلوهای عرشه‌ای با رنگ‌پردازی یکدست',
    description: 'بنر رومیزی، تابلوهای A و تابلوهای رومیزی و دیواری ابعاد بزرگ با چاپی روتالی و کشی دقیق مناسب برای نمایشگاه‌ها، فروشگاه‌ها و تابلوهای تبلیغاتی. مواد اولیه باکیفیت و رویه‌پوشیده به‌گونه‌ی که ضدآب و در معرض نور خورشید مقاوم می‌شود.',
    category: 'بنر',
    price: 3500,
    installment: 1200,
    image: 'https://images.unsplash.com/photo-1599639757245-ef98d9195cdc?auto=format&fit=crop&w=1200&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1599639757245-ef98d9195cdc?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587790375926-4961447c45d1?auto=format&fit=crop&w=800&q=80',
    ]),
    features: JSON.stringify(['ضدآب و ضدخورشید', 'رویه‌ی رویی مقاوم', 'اندازه‌های چاپی بزرگ', 'ارسال و نصب']),
    sort_order: 30,
    is_published: 1,
  },
  {
    slug: 'طراحی-لوگو',
    title: 'طراحی لوگو',
    subtitle: 'لوگوی حرفه‌ای و مینیمال برای برند و تجارت شما',
    description: 'لوگوی شما هویت بصری برندتان است. تیم طراحی ما با یک فرایند دقیق — تحقیق برند، استخراج ایده، ارائه چند طرح موازی برای انتخاب — لوگویی می‌سازد که ماندگار، قابل افزای و در تمام پلتفرم‌ها کار کند. توضیحات اسلایدر، فونت‌ها و رنگ‌ها به انتخاب شماست و بسته به نیاز پنلی از آیکون‌های قابل استفاده در وب‌سایت، برندناک و جمع‌وجور شماست.',
    category: 'طراحی',
    price: 85000,
    installment: 28000,
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1200&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1559511260-66a654ae982a?auto=format&fit=crop&w=800&q=80',
    ]),
    features: JSON.stringify(['۳ طرح اولیه', 'تعداد ردیف‌های نامحدود', 'ارسال فایل‌های وکتور و PNG', 'تکرار طرح تا رضایت کامل']),
    sort_order: 40,
    is_published: 1,
  },
  {
    slug: 'طراحی-بنر',
    title: 'طراحی بنر تبلیغاتی',
    subtitle: 'بنرهای تبلیغاتی و پروموشن برای کمپین‌های شما',
    description: 'بنر تبلیغاتی برای کمپین‌های آنلاین و حضوری با طراحی‌های جذاب و متن‌های کپی‌رایت‌آرا که نرخ کلیک و تبدیل را بالا می‌برد. ما با در نظر گرفتن هویت برند، پیام و روان‌شناسی رنگ، بنرهای مناسب برای هر پلتفرم می‌سازیم.',
    category: 'طراحی',
    price: 35000,
    installment: 12000,
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b8?auto=format&fit=crop&w=1200&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1561070791-2526d30994b8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    ]),
    features: JSON.stringify(['مناسب هر پلتفرم', 'اندازه‌های چندگانه', 'هدایت روند طراحی', 'تکرار طرح تا رضایت']),
    sort_order: 50,
    is_published: 1,
  },
];

/**
 * ایمن‌سازی دیتابیس: ساخت جدول‌ها و افزودن داده‌های اولیه (batch) اگر دیتابیس خالی باشد.
 * این تابع در داخل ورکر اجرا می‌شود — نیازی به دستور اضافه ندارد.
 * با _dbInitialized تغییر می‌کند تا فقط یک بار در instance ورکر اجرا شود.
 */
export async function ensureDatabase(): Promise<void> {
  if (_dbInitialized) return;
  const { DB } = env;

  // ۱) ساخت جدول‌ها و index
  for (const stmt of SCHEMA_SQL.split(';').map((s) => s.trim()).filter(Boolean)) {
    await DB.prepare(stmt).run();
  }

  // ۲) بررسی اگر جدول products خالی است، داده‌های نمونه را درج کنیم
  const countRow = await DB.prepare('SELECT COUNT(*) AS c FROM products').first() as { c: number };
  if (countRow.c === 0) {
    for (const p of SEED_PRODUCTS) {
      await DB.prepare(
        `INSERT OR IGNORE INTO products (slug, title, subtitle, description, category, price, installment, image, gallery, features, sort_order, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        p.slug, p.title, p.subtitle, p.description, p.category,
        p.price, p.installment, p.image, p.gallery, p.features,
        p.sort_order, p.is_published
      ).run();
    }
  }

  _dbInitialized = true;
}

// ============================================================================
// Products
// ============================================================================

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

// ============================================================================
// Orders
// ============================================================================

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

// ============================================================================
// Stats
// ============================================================================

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

// ============================================================================
// Product CRUD (admin)
// ============================================================================

export async function insertProduct(p: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
  const { DB } = env;
  const result = await DB.prepare(
    `INSERT OR IGNORE INTO products (slug, title, subtitle, description, category, price, installment, image, gallery, features, sort_order, is_published)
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
