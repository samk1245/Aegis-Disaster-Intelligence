import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    system: 'AGEIS Emergency Intelligence Command API',
    version: '1.0.0-phase1',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`[AGEIS] Command Intelligence Backend Server initialized on port ${PORT}`);
});
