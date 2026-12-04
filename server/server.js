require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

const DB = path.join(__dirname, 'db.json');
const read = () => JSON.parse(fs.readFileSync(DB, 'utf8'));
const write = (d) => fs.writeFileSync(DB, JSON.stringify(d, null, 2));

app.get('/api/services', (req, res) => res.json(read().services));

app.get('/api/bookings', (req, res) => res.json(read().bookings));

app.post('/api/bookings', (req, res) => {
  const { serviceId, name, phone, address, date, time, notes } = req.body;
  if (!serviceId || !name || !phone || !address || !date)
    return res.status(400).json({ error: 'Name, phone, address and date are required.' });
  if (!/^[0-9+\-\s]{10,15}$/.test(phone))
    return res.status(400).json({ error: 'Enter a valid phone number.' });
  const db = read();
  const service = db.services.find((s) => s.id === Number(serviceId));
  if (!service) return res.status(404).json({ error: 'Service not found.' });
  const booking = {
    id: Date.now(), serviceId: service.id, serviceName: service.name, icon: service.icon,
    price: service.price, name, phone, address, date, time: time || 'Morning',
    notes: notes || '', status: 'pending', createdAt: new Date().toISOString(),
  };
  db.bookings.unshift(booking);
  write(db);
  res.status(201).json(booking);
});

app.patch('/api/bookings/:id', (req, res) => {
  const db = read();
  const b = db.bookings.find((x) => x.id === Number(req.params.id));
  if (!b) return res.status(404).json({ error: 'Booking not found.' });
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(req.body.status))
    return res.status(400).json({ error: 'Invalid status.' });
  b.status = req.body.status;
  write(db);
  res.json(b);
});

app.delete('/api/bookings/:id', (req, res) => {
  const db = read();
  db.bookings = db.bookings.filter((x) => x.id !== Number(req.params.id));
  write(db);
  res.json({ ok: true });
});


// ---------- AUTH ----------
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gharkaam.pk';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD)
    return res.status(401).json({ error: 'Wrong email or password.' });
  const token = jwt.sign({ email }, SECRET, { expiresIn: '7d' });
  res.json({ token, user: { email } });
});

const auth = (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again.' });
  }
};

// ---------- CLIENTS (CRUD, login required) ----------
const clientsOf = (db) => (db.clients = db.clients || []);
const pick = (b) => ({
  name: (b.name || '').trim(), phone: (b.phone || '').trim(), email: (b.email || '').trim(),
  address: (b.address || '').trim(), notes: (b.notes || '').trim(),
});
const check = (c) => {
  if (!c.name || !c.phone) return 'Name and phone are required.';
  if (!/^[0-9+\-\s]{10,15}$/.test(c.phone)) return 'Enter a valid phone number.';
  if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) return 'Enter a valid email.';
};

app.get('/api/clients', auth, (req, res) => res.json(clientsOf(read())));

app.get('/api/clients/:id', auth, (req, res) => {
  const c = clientsOf(read()).find((x) => x.id === Number(req.params.id));
  c ? res.json(c) : res.status(404).json({ error: 'Client not found.' });
});

app.post('/api/clients', auth, (req, res) => {
  const data = pick(req.body);
  const bad = check(data);
  if (bad) return res.status(400).json({ error: bad });
  const db = read();
  const client = { id: Date.now(), ...data, createdAt: new Date().toISOString() };
  clientsOf(db).unshift(client);
  write(db);
  res.status(201).json(client);
});

app.put('/api/clients/:id', auth, (req, res) => {
  const data = pick(req.body);
  const bad = check(data);
  if (bad) return res.status(400).json({ error: bad });
  const db = read();
  const c = clientsOf(db).find((x) => x.id === Number(req.params.id));
  if (!c) return res.status(404).json({ error: 'Client not found.' });
  Object.assign(c, data);
  write(db);
  res.json(c);
});

app.delete('/api/clients/:id', auth, (req, res) => {
  const db = read();
  db.clients = clientsOf(db).filter((x) => x.id !== Number(req.params.id));
  write(db);
  res.json({ ok: true });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
