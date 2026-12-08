import { createApp } from './app.js';
import { openDatabase } from './database.js';

// There are no defaults. Without APP_HOST, Node would listen on every network
// interface, so stop if anything is missing.
for (const name of ['PORT', 'APP_HOST', 'DB_NAME']) {
  if (!process.env[name]) {
    throw new Error(`Missing environment variable ${name}, see .env.example`);
  }
}

const port = process.env.PORT;
const host = process.env.APP_HOST;
const db = openDatabase(process.env.DB_NAME);

createApp(db).listen(port, host, (error) => {
  if (error) throw error;
  console.log(`The shop is running at http://localhost:${port}`);
});
