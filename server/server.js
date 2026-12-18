import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`Celestia backend listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start Celestia server:', error.message);
    process.exit(1);
  }
}

startServer();
