'use strict';
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---- Product API ----
app.get('/api/products', (req, res) => {
  const { category, q } = req.query;
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  if (category && category !== 'all') {
    sql += ' AND LOWER(category) = ?';
    params.push(category.toLowerCase());
  }
  if (q) {
    sql += ' AND LOWER(name) LIKE ?';
    params.push('%' + q.toLowerCase() + '%');
  }
  sql += ' ORDER BY id';
  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

app.get('/api/products/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

app.get('/api/categories', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT category FROM products ORDER BY category').all();
  res.json(rows.map((r) => r.category));
});

// ---- Order API ----
app.post('/api/orders', (req, res) => {
  const { customer, phone, email, address, city, items } = req.body || {};
  if (!customer || !phone || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  let total = 0;
  const safeItems = items.map((it) => {
    const prod = db.prepare('SELECT id, name, price, stock FROM products WHERE id = ?').get(it.id);
    if (!prod) throw { code: 404, msg: 'Product not found: ' + it.id };
    if (prod.stock < it.qty) throw { code: 400, msg: 'Insufficient stock for ' + prod.name };
    const subtotal = prod.price * it.qty;
    total += subtotal;
    return { id: prod.id, name: prod.name, price: prod.price, qty: it.qty };
  });

  try {
    // Update stock within a transaction
    let ref;
    db.exec('BEGIN');
    try {
      safeItems.forEach((it) => {
        db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(it.qty, it.id);
      });
      ref = 'NG-' + Date.now().toString(36).toUpperCase();
      db.prepare(`INSERT INTO orders (ref, customer, phone, email, address, city, items, total)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
        ref, customer, phone, email || null, address || null, city || null,
        JSON.stringify(safeItems), total
      );
      db.exec('COMMIT');
    } catch (e2) {
      db.exec('ROLLBACK');
      throw e2;
    }
    res.status(201).json({ ref, total, items: safeItems });
  } catch (e) {
    if (e && e.code) return res.status(e.code).json({ error: e.msg });
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// ---- Inquiry API ----
app.post('/api/inquiries', (req, res) => {
  const { name, phone, email, message } = req.body || {};
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone required' });
  const info = db.prepare('INSERT INTO inquiries (name, phone, email, message) VALUES (?, ?, ?, ?)')
    .run(name, phone, email || null, message || null);
  res.status(201).json({ id: info.lastInsertRowid });
});

// ---- Health ----
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log('Nini Gold Electronics running at http://localhost:' + PORT);
});
