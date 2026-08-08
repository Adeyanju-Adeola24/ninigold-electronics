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
    ['Samsung Frost-Free Double Door Fridge', 'Fridges', 'Samsung', 385000, 425000, 4.8, 132, 12, '549L, Frost-free, Twin Cooling Plus, Digital Inverter, 10yr compressor warranty', 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=70', 'Best Seller'],
    ['Hisense Single Door Fridge', 'Fridges', 'Hisense', 175000, 195000, 4.5, 201, 20, '156L, Adjustable shelves, Reversible door, Energy efficient, Compact', 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=70', null],
    ['LG 20cu.ft. Side-by-Side Fridge', 'Fridges', 'LG', 520000, null, 4.9, 88, 7, 'Smart Inverter Compressor, Door-in-Door, Ice & water dispenser, 566L', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=70', 'Premium'],
    ['Samsung 160L Chest Freezer', 'Freezers', 'Samsung', 145000, 160000, 4.6, 117, 15, '160L chest freezer, Fast freeze, LED interior, Lock with key, Adjustable basket', 'https://images.unsplash.com/photo-1571772996211-2f02c9727629?auto=format&fit=crop&w=800&q=70', null],
    ['LG 250L Upright Freezer', 'Freezers', 'LG', 265000, null, 4.7, 64, 9, 'Inverter compressor, 250L, Frost-free, Digital display, Temperature alarm', 'https://images.unsplash.com/photo-1582560475093-ba66accbc424?auto=format&fit=crop&w=800&q=70', 'New'],
    ['Scanfrost 2.0 cu.ft. Microwave', 'Microwaves', 'Scanfrost', 58000, 65000, 4.4, 230, 30, '17L, 700W, Digital timer, Auto defrost, Turntable, Child lock', 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=70', 'Deal'],
    ['Samsung Grill Microwave 28L', 'Microwaves', 'Samsung', 145000, null, 4.7, 96, 14, '28L, 1100W, Griller + convection, Ceramic enamel, Sensor cook', 'https://images.unsplash.com/photo-1567925085808-0d2d4f726f87?auto=format&fit=crop&w=800&q=70', null],
    ['LG 55\" 4K Smart TV', 'Televisions', 'LG', 560000, 620000, 4.8, 143, 10, '4K UHD, webOS, ThinQ AI, HDR10, Netflix/YouTube ready, 3 HDMI', 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=70', 'Best Seller'],
    ['Samsung 65\" Crystal UHD TV', 'Televisions', 'Samsung', 680000, 750000, 4.7, 109, 8, '65\" UHD, Crystal Processor 4K, Tizen OS, HDR10+, Slim design', 'https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=800&q=70', 'Premium'],
    ['Samsung 32\" HD Smart TV', 'Televisions', 'Samsung', 148000, null, 4.5, 176, 18, '32\" HD, Smart hub, Great for bedrooms, Wi-Fi built-in, 2 HDMI', 'https://images.unsplash.com/photo-1577979749830-f1d742b96791?auto=format&fit=crop&w=800&q=70', null],
    ['Binatone Washing Machine 7kg', 'Washers', 'Binatone', 148000, 165000, 4.4, 98, 12, '7kg front load, Multiple programs, Energy efficient, Delay start', 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=70', 'Deal'],
    ['LG Automatic Washing Machine 9kg', 'Washers', 'LG', 310000, null, 4.8, 121, 9, '9kg, AI DD motor, 6 motion, TurboWash, Steam, Inverter', 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=800&q=70', null],
    ['Scanfrost Air Conditioner 1.5HP', 'Air Conditioners', 'Scanfrost', 218000, 240000, 4.6, 154, 16, '1.5HP split AC, Cooling & heating, Energy efficient, Washable filter', 'https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?auto=format&fit=crop&w=800&q=70', null],
    ['LG Inverter Air Conditioner 2HP', 'Air Conditioners', 'LG', 425000, null, 4.8, 87, 6, '2HP inverter split, Dual inverter, Quiet operation, Smart control, R32', 'https://images.unsplash.com/photo-1587500413037-0e99cc7ec1db?auto=format&fit=crop&w=800&q=70', 'Premium'],
    ['Binatone Electric Cooker 4 Burner', 'Cookers', 'Binatone', 165000, null, 4.5, 90, 11, '4 burners, Electric oven, Grill, Temperature dial, Easy-clean', 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=70', null],
    ['Scanfrost Stand Fan 16\"', 'Fans', 'Scanfrost', 32000, 39000, 4.3, 305, 40, '16\" stand fan, 3 speeds, Oscillating, Adjustable height, Remote control', 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=800&q=70', 'Deal']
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
