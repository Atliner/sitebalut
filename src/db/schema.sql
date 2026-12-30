-- =====================================================================
-- مرکز طراحی و چاپ بلوط — Schema (Cloudflare D1 / SQLite)
-- =====================================================================

-- منتجات: هر محصول یک صفحه لندینگ دارد
CREATE TABLE IF NOT EXISTS products (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  slug          TEXT    NOT NULL UNIQUE,          -- آدرس محصول: /product/چاپ-روی-لیوان
  title         TEXT    NOT NULL,                  -- عنوان اصلی
  subtitle      TEXT    NOT NULL DEFAULT '',       -- توضیح کوتاه زیر عنوان
  description   TEXT    NOT NULL DEFAULT '',       -- محتوای کامل صفحه لندینگ
  category      TEXT    NOT NULL DEFAULT 'عمده',  -- دسته: لیوان / لباس / بنر / طراحی
  price         REAL    NOT NULL DEFAULT 0,        -- قیمت نقد
  installment   REAL    NOT NULL DEFAULT 0,        -- قیمت اقساطی
  image         TEXT    NOT NULL DEFAULT '',       -- آدرس تصویر هدر
  gallery       TEXT    NOT NULL DEFAULT '[]',     -- گالری: JSON آرایه آدرس‌ها
  features      TEXT    NOT NULL DEFAULT '[]',     -- مزایا: JSON آرایه متغیرها
  sort_order    INTEGER NOT NULL DEFAULT 0,
  is_published  INTEGER NOT NULL DEFAULT 0,        -- 0 = مخفی (فقط ادمین)
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- سفارشات / سطل يؤدم خرید:てしまう برای آمار و پیگیری پرداخت اقساطی
CREATE TABLE IF NOT EXISTS orders (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id     INTEGER NOT NULL,
  customer_name  TEXT    NOT NULL DEFAULT '',
  customer_phone TEXT    NOT NULL DEFAULT '',
  customer_email TEXT    NOT NULL DEFAULT '',
  address        TEXT    NOT NULL DEFAULT '',
  note           TEXT    NOT NULL DEFAULT '',
  amount         REAL    NOT NULL DEFAULT 0,      -- مبلغ مورد نظر مشتری
  status         TEXT    NOT NULL DEFAULT 'pending', -- pending / approved / cancelled
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_published ON products(is_published);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_product ON orders(product_id);
