require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const multer = require('multer');

const Database = require('./classes/Database');
const Login = require('./classes/Login');
const Category = require('./classes/Category');
const Product = require('./classes/Product');
const Order = require('./classes/Order');
const ContactMessage = require('./classes/ContactMessage');
const SalesReport = require('./classes/SalesReport');
const Mailer = require('./classes/Mailer');

const app = express();
const PORT = Number(process.env.PORT || 4000);

const db = new Database();
const login = new Login(db);
const categoryModel = new Category(db);
const productModel = new Product(db);
const orderModel = new Order(db);
const contactModel = new ContactMessage(db);
const salesReportModel = new SalesReport(db);
const mailer = new Mailer();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

const productUploadDir = path.join(__dirname, 'uploads', 'products');
fs.mkdirSync(productUploadDir, { recursive: true });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, productUploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const base = path.basename(file.originalname || 'product', ext).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40);
    cb(null, `${base || 'img'}-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed.'));
    }
    return cb(null, true);
  }
});

app.get('/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ ok: true, db: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ---------------- PUBLIC STOREFRONT API (for Next.js) ----------------
app.get('/api/public/categories', async (_req, res) => {
  try {
    const categories = await categoryModel.list(true);
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/public/products', async (req, res) => {
  try {
    const { category, q, minPrice, maxPrice, sort, flash } = req.query;
    const categories = await categoryModel.list(true);
    let categoryId;
    if (category && category !== 'All') {
      const match = categories.find(
        (c) => c.name.toLowerCase() === String(category).toLowerCase() || c.slug === String(category).toLowerCase()
      );
      if (match) categoryId = match.id;
    }
    const products = await productModel.list({
      onlyActive: true,
      category_id: categoryId,
      q,
      minPrice,
      maxPrice,
      sort,
      is_flash_deal: flash === '1' ? true : undefined
    });
    const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));
    res.json(products.map((p) => ({ ...p, category_name: catMap[p.category_id] || 'General' })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/public/products/:id', async (req, res) => {
  try {
    const product = await productModel.getById(Number(req.params.id));
    if (!product || !product.is_active) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const category = product.category_id ? await categoryModel.getById(product.category_id) : null;
    res.json({ ...product, category_name: category?.name || 'General' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/public/orders', async (req, res) => {
  try {
    const { customer_name, phone, email, area, address, notes, delivery_method, delivery_fee, payment_method, items, subtotal, total } = req.body;
    if (!customer_name || !phone || !email || !address) {
      return res.status(400).json({ error: 'Customer name, phone, email, and address are required.' });
    }
    const created = await orderModel.create({
      customer_name, phone, email, area, address, notes,
      delivery_method, delivery_fee, payment_method, items, subtotal, total
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/public/contact', async (req, res) => {
  try {
    const { name, email, phone, topic, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const created = await contactModel.create({ name, email, phone, topic, message });
    let mailResult = { sent: false };
    try {
      mailResult = await mailer.sendContactAutoReply({
        name,
        email,
        topic: topic || 'General Inquiry'
      });
    } catch (mailErr) {
      mailResult = { sent: false, reason: mailErr.message };
    }
    res.status(201).json({ ...created, emailSent: mailResult.sent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- ADMIN AUTH ----------------
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await login.authenticate(email, password);
    if (!result) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    res.cookie(login.cookieName, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7
    });
    res.json({ admin: result.admin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/logout', (_req, res) => {
  res.clearCookie(login.cookieName);
  res.json({ ok: true });
});

const requireAdmin = login.requireAuth();

app.get('/api/admin/me', requireAdmin, async (req, res) => {
  const admin = await login.getCurrentAdmin(req.admin.id);
  res.json({ admin });
});

// ---------------- ADMIN MODULES ----------------
app.get('/api/admin/categories', requireAdmin, async (req, res) => {
  const result = await categoryModel.paginate(
    { q: req.query.q || '' },
    req.query.page,
    req.query.limit || 5
  );
  res.json(result);
});

app.post('/api/admin/categories', requireAdmin, upload.single('image'), async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.image_url = `/uploads/products/${req.file.filename}`;
  const created = await categoryModel.create(payload);
  res.status(201).json(created);
});

app.put('/api/admin/categories/:id', requireAdmin, upload.single('image'), async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.image_url = `/uploads/products/${req.file.filename}`;
  const updated = await categoryModel.update(Number(req.params.id), payload);
  res.json(updated);
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  const deleted = await categoryModel.remove(Number(req.params.id));
  res.json(deleted);
});

app.get('/api/admin/products', requireAdmin, async (req, res) => {
  const result = await productModel.paginate(
    {
      q: req.query.q || '',
      category_id: req.query.category_id || ''
    },
    req.query.page,
    req.query.limit || 5
  );
  res.json(result);
});

app.post('/api/admin/products', requireAdmin, upload.single('image'), async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.image_url = `/uploads/products/${req.file.filename}`;
  const created = await productModel.create(payload);
  res.status(201).json(created);
});

app.put('/api/admin/products/:id', requireAdmin, upload.single('image'), async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.image_url = `/uploads/products/${req.file.filename}`;
  const updated = await productModel.update(Number(req.params.id), payload);
  res.json(updated);
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const deleted = await productModel.remove(Number(req.params.id));
  res.json(deleted);
});

app.get('/api/admin/orders', requireAdmin, async (req, res) => {
  const result = await orderModel.paginate(
    {
      status: req.query.status || '',
      fromDate: req.query.fromDate || '',
      toDate: req.query.toDate || ''
    },
    req.query.page,
    req.query.limit || 5
  );
  res.json(result);
});

app.get('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const order = await orderModel.getById(Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.put('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const updated = await orderModel.updateStatus(Number(req.params.id), req.body.status);
  res.json(updated);
});

app.delete('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const deleted = await orderModel.remove(Number(req.params.id));
  res.json(deleted);
});

app.get('/api/admin/messages', requireAdmin, async (req, res) => {
  const result = await contactModel.paginate(req.query.status || '', req.query.page, req.query.limit || 5);
  res.json(result);
});

app.put('/api/admin/messages/:id', requireAdmin, async (req, res) => {
  const updated = await contactModel.updateStatus(Number(req.params.id), req.body.status);
  res.json(updated);
});

app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
  const deleted = await contactModel.remove(Number(req.params.id));
  res.json(deleted);
});

app.post('/api/admin/messages/:id/reply', requireAdmin, async (req, res) => {
  try {
    const msg = await contactModel.getById(Number(req.params.id));
    if (!msg) return res.status(404).json({ error: 'Message not found' });

    const { subject, replyMessage } = req.body;
    if (!replyMessage || !String(replyMessage).trim()) {
      return res.status(400).json({ error: 'Reply message is required.' });
    }

    const mailResult = await mailer.sendContactReply({
      to: msg.email,
      name: msg.name,
      subject: subject || `Re: ${msg.topic} - Mobilee Qatar`,
      replyMessage: String(replyMessage).trim(),
      originalMessage: msg.message
    });

    const updated = await contactModel.saveReply(msg.id, String(replyMessage).trim());
    res.json({
      message: updated,
      emailSent: mailResult.sent,
      reason: mailResult.reason || null
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/sales-report', requireAdmin, async (req, res) => {
  const report = await salesReportModel.getReport({
    year: req.query.year || '',
    month: req.query.month || '',
    status: req.query.status || '',
    page: req.query.page || 1,
    limit: req.query.limit || 5
  });
  res.json(report);
});

app.listen(PORT, () => {
  console.log(`Mobilee Qatar Admin Server running on http://localhost:${PORT}`);
});
