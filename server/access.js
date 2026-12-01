// Middleware: the user must be logged in (authentication).
export function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Du måste logga in.' });
  }
  next();
}

// Middleware: the user must own the cart in the URL (authorization).
// A missing cart gives the same answer as someone else's cart,
// so the response does not reveal which cart ids exist.
export function requireCartOwner(db) {
  return (req, res, next) => {
    const cart = db.prepare('SELECT id, userId FROM carts WHERE id = ?').get(req.params.cartId);

    if (!cart || cart.userId !== req.session.userId) {
      return res.status(403).json({ error: 'Du har inte åtkomst till varukorgen.' });
    }
    next();
  };
}
