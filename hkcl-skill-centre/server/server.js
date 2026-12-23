import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory or root directory
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDB, isDbConnected } from './config/db.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import siteSettingsRoutes from './routes/siteSettingsRoutes.js';
import pageContentRoutes from './routes/pageContentRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import typingRoutes from './routes/typingRoutes.js';
import { reviewRoutes, adminReviewRoutes } from './routes/reviews.js';
import adminAuthRoutes from './routes/adminAuthRoutes.js';
import adminAccountRoutes from './routes/adminAccountRoutes.js';
import adminUserRoutes from './routes/adminUserRoutes.js';
import adminDashboardRoutes from './routes/adminDashboardRoutes.js';
import adminEnquiryRoutes from './routes/adminEnquiryRoutes.js';
import adminCourseRoutes from './routes/adminCourseRoutes.js';
import adminAnnouncementRoutes from './routes/adminAnnouncementRoutes.js';
import adminSiteSettingsRoutes from './routes/adminSiteSettingsRoutes.js';
import adminPageContentRoutes from './routes/adminPageContentRoutes.js';
import adminGalleryRoutes from './routes/adminGalleryRoutes.js';
import adminTypingRoutes from './routes/adminTypingRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Support TRUST_PROXY on hosts like Railway/Render for accurate express-rate-limit IPs
if (process.env.TRUST_PROXY) {
  const trustVal = Number(process.env.TRUST_PROXY);
  app.set('trust proxy', Number.isFinite(trustVal) ? trustVal : process.env.TRUST_PROXY === 'true' ? 1 : false);
}

// Parse comma-separated allowed origins from CLIENT_ORIGIN
const configuredOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

const devOrigins = ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];
const allowedOrigins = isProduction
  ? configuredOrigins
  : [...new Set([...configuredOrigins, ...devOrigins])];

// Middleware
app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server / curl requests with no Origin header
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  })
);

// Allow larger base64 payloads ONLY on protected upload endpoints
app.post('/api/admin/gallery/upload', express.json({ limit: '8mb' }));
app.post('/api/admin/settings/media', express.json({ limit: '25mb' }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ limit: '100kb', extended: true }));

// Connect to MongoDB
connectDB();

// Public API Routes
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/settings', siteSettingsRoutes);
app.use('/api/pages', pageContentRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/typing', typingRoutes);
app.use('/api/reviews', reviewRoutes);

// Admin Auth & Account Routes
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/account', adminAccountRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin', adminDashboardRoutes);
app.use('/api/admin/enquiries', adminEnquiryRoutes);
app.use('/api/admin/courses', adminCourseRoutes);
app.use('/api/admin/announcements', adminAnnouncementRoutes);
app.use('/api/admin/settings', adminSiteSettingsRoutes);
app.use('/api/admin/pages', adminPageContentRoutes);
app.use('/api/admin/gallery', adminGalleryRoutes);
app.use('/api/admin/typing', adminTypingRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'HKCL Skill Centre Enquiry API',
    version: '1.0.0',
    database: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// 404 Route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large.',
    });
  }
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: isProduction ? 'Internal server error occurred.' : err.message || 'Internal server error occurred.',
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]', err);
});

const isMainModule =
  process.argv[1] &&
  (process.argv[1].replace(/\\/g, '/').endsWith('/server.js') ||
    process.argv[1].replace(/\\/g, '/').endsWith('/server/server.js'));

if (isMainModule) {
  app.listen(PORT, () => {
    console.log(`HKCL Skill Centre Enquiry API running on port ${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
  });
}

export default app;
