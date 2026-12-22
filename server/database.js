import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './passwords.js';

// Opens the database, creates the tables and adds demo data the first time.
// Use ':memory:' to get a temporary database, for example in tests.
export function openDatabase(filePath) {
  const db = new DatabaseSync(filePath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS supportTickets (
      id INTEGER PRIMARY KEY,
      userId INTEGER NOT NULL REFERENCES users(id),
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      price INTEGER NOT NULL CHECK (price > 0)
    );

    -- Each user owns exactly one cart
    CREATE TABLE IF NOT EXISTS carts (
      id INTEGER PRIMARY KEY,
      userId INTEGER NOT NULL UNIQUE REFERENCES users(id)
    );

    -- There is no price here: the price always comes from products
    CREATE TABLE IF NOT EXISTS cartItems (
      cartId INTEGER NOT NULL REFERENCES carts(id),
      productId INTEGER NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      PRIMARY KEY (cartId, productId)
    );
  `);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (count === 0) addDemoData(db);
  addDemoTickets(db);

  return db;
}

// Fictional users with public passwords. Never do this with real accounts.
function addDemoData(db) {
  const addUser = db.prepare('INSERT INTO users (username, passwordHash) VALUES (?, ?)');
  const addCart = db.prepare('INSERT INTO carts (userId) VALUES (?)');
  const addProduct = db.prepare('INSERT INTO products (name, price) VALUES (?, ?)');

  for (const [username, password] of [['Anna', 'anna-demo'], ['Bo', 'bo-demo']]) {
    const { lastInsertRowid } = addUser.run(username, hashPassword(password));
    addCart.run(lastInsertRowid);
  }

  for (const [name, price] of [['Mugg', 79], ['T-shirt', 199], ['Ryggsäck', 449]]) {
    addProduct.run(name, price);
  }
}

// Also seeds existing local demo databases.
function addDemoTickets(db) {
  if (db.prepare('SELECT COUNT(*) AS count FROM supportTickets').get().count !== 0) return;
  const findUser = db.prepare('SELECT id FROM users WHERE username = ?');
  const insert = db.prepare('INSERT INTO supportTickets (userId, subject, message, status) VALUES (?, ?, ?, ?)');
  db.exec('BEGIN');
  try {
    for (const [username, subject, message, status] of [
      ['Anna', 'Felaktig faktura', 'Min faktura visar fel belopp.', 'open'],
      ['Anna', 'Problem med betalning', 'Betalningen gick inte igenom.', 'closed'],
      ['Bo', 'Saknar leverans', 'Mitt paket har inte kommit till Exempelgatan 12 (fiktiv adress).', 'open'],
      ['Bo', 'Vill returnera en vara', 'Jag vill returnera min ryggsäck.', 'open'],
    ]) {
      const user = findUser.get(username);
      if (user) insert.run(user.id, subject, message, status);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
