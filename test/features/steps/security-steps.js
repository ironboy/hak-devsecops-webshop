// These steps call the API directly, like an attacker who skips the web page.
// A hidden button does not protect anything: the server must say no.
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { findProduct, passwords } from '../support/demo-data.js';

Given('att {string} har en varukorg med {int} st {string}', async function (username, quantity, productName) {
  const client = await this.createApiClient();
  const login = await client.post('/api/login', {
    data: { username, password: passwords[username] },
  });
  expect(login.status()).toBe(200);
  const { cartId } = await login.json();

  const product = await findProduct(client, productName);
  const added = await client.post(`/api/carts/${cartId}/items`, {
    data: { productId: product.id, quantity },
  });
  expect(added.status()).toBe(201);

  // Remember the owner's client and cart id for later steps
  this.owners = { ...this.owners, [username]: { client, cartId } };
});

Given('att besökaren inte är inloggad', async function () {
  const response = await this.page.request.get('/api/me');
  expect(response.status()).toBe(401);
});

// page.request uses the same cookies as the browser,
// so the request is sent as the user who is logged in there.
When('kunden/besökaren försöker läsa varukorgen som tillhör {string}', async function (owner) {
  const { cartId } = this.owners[owner];
  this.response = await this.page.request.get(`/api/carts/${cartId}`);
});

When('kunden försöker läsa sammanställningen av varukorgen som tillhör {string}', async function (owner) {
  const { cartId } = this.owners[owner];
  this.response = await this.page.request.get(`/api/carts/${cartId}/summary`);
});

When('kunden försöker lägga till {int} st {string} i varukorgen som tillhör {string}', async function (quantity, productName, owner) {
  const { cartId } = this.owners[owner];
  const product = await findProduct(this.page.request, productName);
  this.response = await this.page.request.post(`/api/carts/${cartId}/items`, {
    data: { productId: product.id, quantity },
  });
});

When('kunden försöker ändra antalet av {string} till {int} i varukorgen som tillhör {string}', async function (productName, quantity, owner) {
  const { cartId } = this.owners[owner];
  const product = await findProduct(this.page.request, productName);
  this.response = await this.page.request.put(`/api/carts/${cartId}/items/${product.id}`, {
    data: { quantity },
  });
});

When('kunden försöker ta bort {string} från varukorgen som tillhör {string}', async function (productName, owner) {
  const { cartId } = this.owners[owner];
  const product = await findProduct(this.page.request, productName);
  this.response = await this.page.request.delete(`/api/carts/${cartId}/items/${product.id}`);
});

When('kunden skickar det nya antalet {int} för {string} till servern', async function (quantity, productName) {
  const me = await this.page.request.get('/api/me');
  const { cartId } = await me.json();
  const product = await findProduct(this.page.request, productName);
  this.response = await this.page.request.put(`/api/carts/${cartId}/items/${product.id}`, {
    data: { quantity },
  });
});

When('kunden skickar {int} st {string} till servern', async function (quantity, productName) {
  this.response = await addToOwnCart(this.page.request, productName, { quantity });
});

When('kunden skickar {int} st {string} med det egna priset {int} kr till servern', async function (quantity, productName, price) {
  this.response = await addToOwnCart(this.page.request, productName, { quantity, price });
});

Then('ska servern svara med status {int}', function (status) {
  expect(this.response.status()).toBe(status);
});

Then('svaret ska inte innehålla {string}', async function (text) {
  expect(await this.response.text()).not.toContain(text);
});

Then('varukorgen som tillhör {string} ska fortfarande innehålla {int} st {string}', async function (owner, quantity, productName) {
  const { client, cartId } = this.owners[owner];
  const response = await client.get(`/api/carts/${cartId}`);
  const { items } = await response.json();
  expect(items).toEqual([expect.objectContaining({ name: productName, quantity })]);
});

async function addToOwnCart(apiClient, productName, values) {
  const me = await apiClient.get('/api/me');
  const { cartId } = await me.json();
  const product = await findProduct(apiClient, productName);
  return apiClient.post(`/api/carts/${cartId}/items`, {
    data: { productId: product.id, ...values },
  });
}
