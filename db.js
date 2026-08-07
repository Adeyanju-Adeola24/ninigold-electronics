'use strict';
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, 'ninigold.db'));

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    brand TEXT,
    price REAL NOT NULL,
    old_price REAL,
    rating REAL DEFAULT 4.5,
    reviews INTEGER DEFAULT 0,
    stock INTEGER DEFAULT 10,
    features TEXT,
    image TEXT,
    badge TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref TEXT UNIQUE NOT NULL,
    customer TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT,
    city TEXT,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    message TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Seed products only if table is empty
const count = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
if (count === 0) {
  const seed = db.prepare(`
    INSERT INTO products (name, category, brand, price, old_price, rating, reviews, stock, features, image, badge)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    ['iPhone 15 Pro Max', 'Phones', 'Apple', 1450000, 1580000, 4.9, 214, 8, 'A17 Pro chip, 256GB, Titanium, 48MP camera, Dynamic Island', 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=70', 'Hot'],
    ['Samsung Galaxy S24 Ultra', 'Phones', 'Samsung', 1350000, 1480000, 4.8, 176, 10, 'Snapdragon 8 Gen 3, 256GB, 200MP camera, S Pen, 5000mAh', 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=70', 'New'],
    ['Apple MacBook Pro 14"', 'Laptops', 'Apple', 2350000, null, 5.0, 98, 5, 'M3 Pro chip, 18GB RAM, 512GB SSD, Liquid Retina XDR', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=70', 'Premium'],
    ['Dell XPS 13', 'Laptops', 'Dell', 980000, 1080000, 4.6, 63, 12, 'Intel Core i7, 16GB RAM, 512GB SSD, 13.4" InfinityEdge', 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=70', null],
    ['Sony WH-1000XM5', 'Audio', 'Sony', 385000, 420000, 4.9, 341, 15, 'Industry-leading noise cancel, 30hr battery, Hi-Res audio, multipoint', 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=70', 'Best Seller'],
    ['Apple AirPods Pro 2', 'Audio', 'Apple', 245000, 275000, 4.8, 289, 20, 'Active noise cancellation, Adaptive Audio, USB-C, MagSafe case', 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=70', null],
    ['Samsung 55" 4K Smart TV', 'TVs', 'Samsung', 680000, 750000, 4.7, 122, 7, '4K UHD, Crystal Processor, Tizen OS, HDR10+, 3 HDMI', 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=70', 'Deal'],
    ['LG 65" OLED TV', 'TVs', 'LG', 1250000, null, 4.9, 87, 4, 'OLED evo, 120Hz, Dolby Vision & Atmos, webOS, G-Sync', 'https://images.unsplash.com/photo-1567690187548-f07b1d8bf5a8?auto=format&fit=crop&w=800&q=70', 'Premium'],
    ['iPad Pro 12.9"', 'Tablets', 'Apple', 1280000, null, 4.8, 74, 6, 'M2 chip, Liquid Retina XDR, 256GB, Apple Pencil hover', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=70', null],
    ['Samsung Galaxy Tab S9', 'Tablets', 'Samsung', 720000, 790000, 4.6, 58, 9, 'Snapdragon 8 Gen 2, 12.4" AMOLED 120Hz, S Pen included', 'https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=800&q=70', 'New'],
    ['PlayStation 5 Slim', 'Gaming', 'Sony', 645000, null, 4.9, 402, 11, '4K 120Hz, 1TB SSD, DualSense, ray tracing', 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=70', 'Best Seller'],
    ['Xbox Series X', 'Gaming', 'Microsoft', 570000, 620000, 4.7, 156, 8, '4K 120Hz, 1TB SSD, Quick Resume, Game Pass ready', 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?auto=format&fit=crop&w=800&q=70', null],
    ['Anker PowerCore 20000mAh', 'Accessories', 'Anker', 45000, 58000, 4.7, 512, 50, '20,000mAh, 18W fast charge, dual USB, compact', 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=70', 'Deal'],
    ['Logitech MX Master 3S', 'Accessories', 'Logitech', 85000, null, 4.8, 231, 25, '8K DPI sensor, silent clicks, multi-device, USB-C charging', 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=70', null],
    ['Bose QuietComfort Ultra', 'Audio', 'Bose', 420000, 470000, 4.8, 167, 6, 'World-class ANC, Immersive Audio, 24hr battery, Snapdragon Sound', 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=70', 'New'],
    ['HP Spectre x360', 'Laptops', 'HP', 1150000, 1250000, 4.5, 49, 6, 'Intel Core i7, 16GB RAM, 1TB SSD, 13.5" OLED touch', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=70', null]
  ];

  try {
    db.exec('BEGIN');
    for (const r of products) seed.run(...r);
    db.exec('COMMIT');
    console.log('[db] Seeded ' + products.length + ' products');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

module.exports = db;
