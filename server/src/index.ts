import express from 'express';
import cors from 'cors';
import { runRouter } from './routes/run.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', sandboxImage: process.env.SANDBOX_IMAGE || 'mundo-c-sandbox' });
  });

  app.use('/api', runRouter);

  return app;
}

const PORT = Number(process.env.PORT || 3001);

if (process.env.NODE_ENV !== 'test') {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[mundo-segun-c-server] Escuchando en http://localhost:${PORT}`);
  });
}
