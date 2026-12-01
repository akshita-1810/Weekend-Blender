import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase, getDatabaseStatus } from './config/db.js';
import memoryRoutes from './routes/memoryRoutes.js';
import { LOCAL_UPLOADS_DIR } from './services/storageService.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_URL,
  })
);
app.use(express.json());
app.use('/uploads', express.static(LOCAL_UPLOADS_DIR));

app.get('/', (_req, res) => {
  res.json({
    name: 'Weekend Blender API',
    status: 'running',
    healthEndpoint: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'weekend-blender-api',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: getDatabaseStatus(),
  });
});

app.use('/api/memories', memoryRoutes);

async function startServer() {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`Weekend Blender backend listening on http://localhost:${PORT}`);
  });
}

startServer();
