// This file starts and stops everything the tests need.
// You do not have to understand it to read or write scenarios.
import { mkdirSync } from 'node:fs';
import { After, AfterAll, Before, BeforeAll, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, request } from '@playwright/test';
import { createApp } from '../../../server/app.js';
import { openDatabase } from '../../../server/database.js';

setDefaultTimeout(30_000);

let browser;

BeforeAll(function () {
  mkdirSync('reports', { recursive: true });
});

// Every scenario gets its own database, server and browser window,
// so one scenario can never affect another.
Before(async function () {
  const { headed } = this.parameters;
  browser ??= await chromium.launch({ headless: !headed, slowMo: headed ? 700 : 0 });

  this.db = openDatabase(':memory:');
  this.server = await new Promise((resolve, reject) => {
    const server = createApp(this.db).listen(0, '127.0.0.1', (error) => {
      if (error) reject(error);
      else resolve(server);
    });
  });
  this.baseURL = `http://127.0.0.1:${this.server.address().port}`;

  this.context = await browser.newContext({ baseURL: this.baseURL });
  this.page = await this.context.newPage();

  // Extra API clients, with their own cookies, separate from the browser
  this.apiClients = [];
  this.createApiClient = async () => {
    const client = await request.newContext({ baseURL: this.baseURL });
    this.apiClients.push(client);
    return client;
  };
});

After(async function () {
  for (const client of this.apiClients ?? []) await client.dispose();
  await this.context?.close();
  if (this.server) {
    this.server.closeAllConnections();
    await new Promise((resolve) => this.server.close(resolve));
  }
  this.db?.close();
});

AfterAll(async function () {
  await browser?.close();
});
