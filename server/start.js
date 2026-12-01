import { createApp } from './app.js';
import { openDatabase } from './database.js';

const port = process.env.PORT || 3000;
const db = openDatabase('shop.db');

// Only listen on this computer, since the demo passwords are public
createApp(db).listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`The shop is running at http://localhost:${port}`);
});
