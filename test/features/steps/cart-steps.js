// These steps use the web page, just like a real customer.
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { passwords } from '../support/demo-data.js';

async function logIn(page, username) {
  await page.goto('/');
  await page.getByLabel('Användarnamn').fill(username);
  await page.getByLabel('Lösenord').fill(passwords[username]);
  await page.getByRole('button', { name: 'Logga in' }).click();
  await expect(page.getByText(`Inloggad som ${username}`)).toBeVisible();
}

function findCartItem(page, productName) {
  const cart = page.getByRole('region', { name: 'Varukorg' });
  return cart.getByRole('listitem').filter({ hasText: productName });
}

// {string} gives us the text between the quotes, without the quotes
Given('att {string} är inloggad', async function (username) {
  await logIn(this.page, username);
});

Given('att varukorgen är tom', async function () {
  await expect(this.page.getByText('Varukorgen är tom.')).toBeVisible();
});

// {int} gives us a real number, not a string
When('kunden lägger till {int} st {string}', async function (quantity, productName) {
  const products = this.page.getByRole('region', { name: 'Produkter' });
  const product = products.getByRole('listitem').filter({ hasText: productName });
  await product.getByLabel('Antal').fill(String(quantity));

  // Start listening before the click, then wait until the server has answered
  const serverAnswer = this.page.waitForResponse('**/api/carts/*/items');
  await product.getByRole('button', { name: 'Lägg till' }).click();
  await serverAnswer;
});

When('kunden ändrar antalet av {string} till {int}', async function (productName, quantity) {
  const item = findCartItem(this.page, productName);
  await item.getByLabel('Antal').fill(String(quantity));

  const serverAnswer = this.page.waitForResponse('**/api/carts/*/items/*');
  await item.getByRole('button', { name: 'Uppdatera' }).click();
  await serverAnswer;
});

When('kunden tar bort {string} från varukorgen', async function (productName) {
  const serverAnswer = this.page.waitForResponse('**/api/carts/*/items/*');
  await findCartItem(this.page, productName).getByRole('button', { name: 'Ta bort' }).click();
  await serverAnswer;
});

When('kunden loggar ut', async function () {
  await this.page.getByRole('button', { name: 'Logga ut' }).click();
  await expect(this.page.getByRole('button', { name: 'Logga in' })).toBeVisible();
});

When('{string} loggar in igen', async function (username) {
  await logIn(this.page, username);
});

Then('ska varukorgen innehålla {int} st {string}', async function (quantity, productName) {
  await expect(findCartItem(this.page, productName)).toContainText(`${quantity} st ${productName}`);
});

Then('ska varukorgen inte innehålla {string}', async function (productName) {
  await expect(findCartItem(this.page, productName)).toHaveCount(0);
});

Then('ska summan vara {int} kr', async function (total) {
  // Reload to see what the server has saved, not only what the page shows
  await this.page.reload();
  await expect(this.page.locator('#cart-total')).toHaveText(`${total} kr`);
});

function findSummaryItem(page, productName) {
  const summary = page.getByRole('region', { name: 'Din beställning' });
  return summary.getByRole('listitem').filter({ hasText: productName });
}

When('kunden går till kassan', async function () {
  await this.page.getByRole('link', { name: 'Till kassan' }).click();
  await expect(this.page.getByRole('button', { name: 'Välj leverans' })).toBeVisible();
});

When('kunden väljer att fortsätta handla', async function () {
  await this.page.getByRole('link', { name: 'Fortsätt handla' }).click();
});

Then('ska sammanställningen innehålla {int} st {string}', async function (quantity, productName) {
  await expect(findSummaryItem(this.page, productName)).toContainText(`${quantity} st ${productName}`);
});

Then('ska sammanställningens summa vara {int} kr', async function (total) {
  await expect(this.page.locator('#summary-total')).toHaveText(`${total} kr`);
});
