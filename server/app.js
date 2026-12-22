import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import { requireCartOwner, requireLogin } from './access.js';
import { verifyPassword } from './passwords.js';

const MAX_QUANTITY = 99;
const publicFolder = fileURLToPath(new URL('../public', import.meta.url));

// Creates the app without starting it, so the tests can start their own copy.
export function createApp(db) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  // Sessions are kept in memory (the default MemoryStore). That is simple, but
  // everyone is logged out on restart, and it is not meant for production.
  app.use(session({
    name: 'sessionId',
    secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // JavaScript in the browser cannot read the cookie
      sameSite: 'strict', // Other sites cannot make requests with the cookie
      secure: false, // Must be true when the site uses HTTPS
    },
  }));

  app.use(express.static(publicFolder));

  // --- Login ---

  app.post('/api/login', (req, res, next) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Ange användarnamn och lösenord.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Fel användarnamn eller lösenord.' });
    }

    // A new session id at login protects against session fixation
    req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.userId = user.id;
      res.json(getCurrentUser(user.id));
    });
  });

  app.post('/api/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('sessionId').status(204).end();
    });
  });

  app.get('/api/me', requireLogin, (req, res) => {
    res.json(getCurrentUser(req.session.userId));
  });

  // --- Products (open to everyone) ---

  app.get('/api/products', (req, res) => {
    res.json(db.prepare('SELECT id, name, price FROM products ORDER BY id').all());
  });

  // --- Carts (only for the owner) ---

  // This protects every route below that starts with /api/carts/:cartId
  app.use('/api/carts/:cartId', requireLogin, requireCartOwner(db));

  app.get('/api/carts/:cartId', (req, res) => {
    res.json(getCart(req.params.cartId));
  });

  // A summary to look through before choosing delivery. It only reads the cart.
  app.get('/api/carts/:cartId/summary', (req, res) => {
    const { id, items, total } = getCart(req.params.cartId);
    res.json({
      id,
      items: items.map((item) => ({ ...item, lineTotal: item.price * item.quantity })),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      total,
    });
  });

  app.post('/api/carts/:cartId/items', (req, res) => {
    // Only productId and quantity are used. A price from the client is ignored.
    const { productId, quantity } = req.body ?? {};

    if (!isValidQuantity(quantity)) return sendInvalidQuantity(res);
    if (!Number.isInteger(productId) || !db.prepare('SELECT id FROM products WHERE id = ?').get(productId)) {
      return res.status(400).json({ error: 'Produkten finns inte.' });
    }

    const { cartId } = req.params;
    const existingItem = db.prepare('SELECT quantity FROM cartItems WHERE cartId = ? AND productId = ?')
      .get(cartId, productId);
    const newQuantity = (existingItem?.quantity ?? 0) + quantity;

    if (!isValidQuantity(newQuantity)) {
      return res.status(400).json({ error: `Du kan ha högst ${MAX_QUANTITY} av varje produkt.` });
    }

    // The question marks keep data apart from the SQL code (prevents SQL injection)
    db.prepare(`
      INSERT INTO cartItems (cartId, productId, quantity) VALUES (?, ?, ?)
      ON CONFLICT (cartId, productId) DO UPDATE SET quantity = excluded.quantity
    `).run(cartId, productId, newQuantity);

    res.status(201).json(getCart(cartId));
  });

  // Sets a new quantity. Use DELETE to remove a product, not quantity 0.
  app.put('/api/carts/:cartId/items/:productId', (req, res) => {
    const { cartId, productId } = req.params;
    const { quantity } = req.body ?? {};

    if (!isValidQuantity(quantity)) return sendInvalidQuantity(res);

    const { changes } = db.prepare('UPDATE cartItems SET quantity = ? WHERE cartId = ? AND productId = ?')
      .run(quantity, cartId, productId);
    if (changes === 0) return sendItemNotFound(res);

    res.json(getCart(cartId));
  });

  app.delete('/api/carts/:cartId/items/:productId', (req, res) => {
    const { cartId, productId } = req.params;

    const { changes } = db.prepare('DELETE FROM cartItems WHERE cartId = ? AND productId = ?')
      .run(cartId, productId);
    if (changes === 0) return sendItemNotFound(res);

    res.json(getCart(cartId));
  });

  // --- Support tickets (local teaching example with fictional data) ---

  app.get('/api/support-tickets', requireLogin, (req, res) => {
    const tickets = db.prepare(`
      SELECT id, userId, subject, message, status
      FROM supportTickets
      WHERE userId = ?
      ORDER BY id
    `).all(req.session.userId);
    res.json(tickets);
  });

  // Deliberately missing the ownership check for the access-control lesson.
  // Never deploy this version or use it with real customer data.
  app.get('/api/support-tickets/:id', requireLogin, (req, res) => {
    const ticket = db.prepare(`
      SELECT id, userId, subject, message, status
      FROM supportTickets WHERE id = ?
    `).get(req.params.id); //       # AND userId = ? , req.session.userId
    if (!ticket) {
      return res.status(404).json({ error: 'Ärendet finns inte.' });
    }
    res.json(ticket);
  });

  app.post('/api/support-tickets', requireLogin, (req, res) => {
    const { subject, message } = req.body ?? {};
    if (typeof subject !== 'string' || typeof message !== 'string' ||
      !subject.trim() || !message.trim()) {
      return res.status(400).json({ error: 'Ange ämne och meddelande.' });
    }

    const result = db.prepare(`
      INSERT INTO supportTickets (userId, subject, message)
      VALUES (?, ?, ?)
    `).run(req.session.userId, subject.trim(), message.trim());

    const ticket = db.prepare(`
      SELECT id, userId, subject, message, status
      FROM supportTickets WHERE id = ?
    `).get(result.lastInsertRowid);
    res.status(201).json(ticket);
  });

  // --- Errors ---

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Sidan finns inte.' });
  });

  // Log server errors here, but never send the details to the client.
  // Express needs all four parameters to recognise an error handler.
  app.use((error, req, res, next) => {
    const status = error.status ?? 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? 'Något gick fel.' : 'Ogiltig förfrågan.' });
  });

  // --- Helper functions ---

  function getCurrentUser(userId) {
    return db.prepare(`
      SELECT users.username, carts.id AS cartId
      FROM users JOIN carts ON carts.userId = users.id
      WHERE users.id = ?
    `).get(userId);
  }

  function getCart(cartId) {
    const items = db.prepare(`
      SELECT products.id AS productId, products.name, products.price, cartItems.quantity
      FROM cartItems JOIN products ON products.id = cartItems.productId
      WHERE cartItems.cartId = ?
      ORDER BY products.id
    `).all(cartId);

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { id: Number(cartId), items, total };
  }

  return app;
}

function sendInvalidQuantity(res) {
  res.status(400).json({ error: `Antalet måste vara ett heltal från 1 till ${MAX_QUANTITY}.` });
}

function sendItemNotFound(res) {
  res.status(404).json({ error: 'Varan finns inte i varukorgen.' });
}

function isValidQuantity(quantity) {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY;
}
