import app, { ensureDbConnected } from './app.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await ensureDbConnected();

    app.listen(PORT, () => {
      console.log(`Dream11 server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
