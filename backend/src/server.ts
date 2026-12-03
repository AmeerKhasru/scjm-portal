import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { initializeDatabase } from './config/initDb.js';
import { seedDefaultAdmin } from './utils/seedAdmin.js';
import authRoutes from './modules/auth/auth.routes.js';
import khutbahRoutes from './modules/khutbah/khutbah.routes.js';
import communityRoutes from './modules/community/community.routes.js';
import campaignRoutes from './modules/campaign/campaign.routes.js';
import qnaRoutes from './modules/qna/qna.routes.js';
import financeRoutes from './modules/finance/finance.routes.js';


dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Security & Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Health Check Route
app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'SCJM Portal API',
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/khutbahs', khutbahRoutes);
app.use('/api/v1/community', communityRoutes);
app.use('/api/v1/campaigns', campaignRoutes);
app.use('/api/v1/qna', qnaRoutes);
app.use('/api/v1/finance', financeRoutes);



// 404 Handler for unknown routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message,
  });
});

// Start Server after DB Init & Default Admin Seed
const startServer = async (): Promise<void> => {
  try {
    await initializeDatabase();
    await seedDefaultAdmin();

    app.listen(PORT, () => {
      console.log(`🚀 SCJM Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start SCJM Server:', error);
    process.exit(1);
  }
};

startServer();