import { callApi } from './api.js';

const find = (selector) => document.querySelector(selector);

function createRow(item) {
  const row = document.createElement('li');
  // textContent shows text as text, never as HTML (prevents XSS)
  row.textContent = `${item.quantity} st ${item.name} à ${item.price} kr, ${item.lineTotal} kr`;
  return row;
}

async function showSummary() {
  let user;
  try {
    user = await callApi('/me');
  } catch {
    location.replace('/'); // Not logged in: go to the page with the login form
    return;
  }

  const summary = await callApi(`/carts/${user.cartId}/summary`);
  const isEmpty = summary.items.length === 0;

  find('#summary-items').replaceChildren(...summary.items.map(createRow));
  find('#summary-count').textContent = summary.itemCount;
  find('#summary-total').textContent = `${summary.total} kr`;
  find('#empty-cart').hidden = !isEmpty;
  find('#delivery-button').hidden = isEmpty;
}

// Choosing delivery is not built yet
find('#delivery-button').addEventListener('click', () => {
  find('#delivery-info').textContent = 'Leveransval är inte byggt än.';
});

try {
  await showSummary();
} catch (error) {
  find('#message').textContent = error.message;
}
