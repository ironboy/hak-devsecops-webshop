const find = (selector) => document.querySelector(selector);

let currentUser = null;

// Calls the REST API and returns the answer as an object.
async function callApi(path, method = 'GET', body) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

// Runs an action and shows the error message if it fails.
async function run(action) {
  find('#message').textContent = '';
  try {
    await action();
  } catch (error) {
    find('#message').textContent = error.message;
  }
}

async function showPage() {
  const isLoggedIn = currentUser !== null;

  // Get all data first, so the previous user's cart is never shown
  const products = await callApi('/products');
  const cart = isLoggedIn
    ? await callApi(`/carts/${currentUser.cartId}`)
    : { items: [], total: 0 };
  showProducts(products);
  showCart(cart);

  find('#login-form').hidden = isLoggedIn;
  find('#login-hint').hidden = isLoggedIn;
  find('#user-info').hidden = !isLoggedIn;
  find('#cart').hidden = !isLoggedIn;
  find('#greeting').textContent = isLoggedIn ? `Inloggad som ${currentUser.username}` : '';
}

function showProducts(products) {
  find('#product-list').replaceChildren(...products.map(createProductRow));
}

function createProductRow(product) {
  const row = document.createElement('li');

  // textContent shows text as text, never as HTML (prevents XSS)
  const description = document.createElement('span');
  description.textContent = `${product.name}, ${product.price} kr`;
  row.append(description);

  // Hiding the form is only for convenience. The server does the real check.
  if (currentUser) row.append(createAddForm(product));
  return row;
}

function createAddForm(product) {
  const form = document.createElement('form');
  form.innerHTML = `
    <label>Antal <input name="quantity" type="number" min="1" max="99" value="1" required></label>
    <button>Lägg till</button>
  `;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(async () => {
      const quantity = Number(form.elements.quantity.value);
      showCart(await callApi(`/carts/${currentUser.cartId}/items`, 'POST', {
        productId: product.id,
        quantity,
      }));
    });
  });

  return form;
}

function showCart(cart) {
  find('#empty-cart').hidden = cart.items.length > 0;
  find('#cart-total').textContent = `${cart.total} kr`;
  find('#cart-items').replaceChildren(...cart.items.map(createCartRow));
}

function createCartRow(item) {
  const row = document.createElement('li');

  const description = document.createElement('span');
  description.textContent = `${item.quantity} st ${item.name}, ${item.price * item.quantity} kr`;

  row.append(description, createChangeForm(item));
  return row;
}

function createChangeForm(item) {
  const path = `/carts/${currentUser.cartId}/items/${item.productId}`;
  const form = document.createElement('form');
  form.innerHTML = `
    <label>Antal <input name="quantity" type="number" min="1" max="99" required></label>
    <button>Uppdatera</button>
    <button type="button" class="remove">Ta bort</button>
  `;
  form.elements.quantity.value = item.quantity;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(async () => {
      const quantity = Number(form.elements.quantity.value);
      showCart(await callApi(path, 'PUT', { quantity }));
    });
  });

  form.querySelector('.remove').addEventListener('click', () => run(async () => {
    showCart(await callApi(path, 'DELETE'));
  }));

  return form;
}

find('#login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  run(async () => {
    const { username, password } = Object.fromEntries(new FormData(form));
    currentUser = await callApi('/login', 'POST', { username, password });
    form.reset();
    await showPage();
  });
});

find('#logout-button').addEventListener('click', () => run(async () => {
  await callApi('/logout', 'POST');
  currentUser = null;
  await showPage();
}));

// Find out if the user is already logged in when the page loads
try {
  currentUser = await callApi('/me');
} catch {
  currentUser = null;
}
await run(showPage);
