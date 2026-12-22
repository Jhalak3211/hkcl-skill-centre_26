/**
 * One-time CLI script to seed an initial admin account.
 * Reads credentials EXCLUSIVELY from environment variables:
 * - MONGODB_URI
 * - ADMIN_NAME
 * - ADMIN_EMAIL
 * - ADMIN_PASSWORD (min 10 characters)
 * - ADMIN_ROLE (optional: 'super_admin' | 'editor', default 'super_admin')
 *
 * Refuses duplicate email creation. Never logs passwords or secrets.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import { hashPassword } from '../utils/password.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config();

async function run() {
  const uri = (process.env.MONGODB_URI || '').trim();
  const name = (process.env.ADMIN_NAME || '').trim();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const role = (process.env.ADMIN_ROLE || 'super_admin').trim();

  if (!uri) {
    console.error('[SeedAdmin] Missing MONGODB_URI environment variable.');
    process.exit(1);
  }
  if (!name || name.length < 2) {
    console.error('[SeedAdmin] Missing or invalid ADMIN_NAME (min 2 characters).');
    process.exit(1);
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('[SeedAdmin] Missing or invalid ADMIN_EMAIL.');
    process.exit(1);
  }
  if (typeof password !== 'string' || password.length < 10) {
    console.error('[SeedAdmin] Missing or weak ADMIN_PASSWORD (min 10 characters).');
    process.exit(1);
  }
  if (!['super_admin', 'editor'].includes(role)) {
    console.error('[SeedAdmin] ADMIN_ROLE must be "super_admin" or "editor".');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });

    const existing = await Admin.findOne({ email }).select('_id');
    if (existing) {
      console.error('[SeedAdmin] Refused: an admin account with that email already exists.');
      process.exitCode = 1;
      return;
    }

    const passwordHash = await hashPassword(password);
    await Admin.create({
      name,
      email,
      passwordHash,
      role,
      isActive: true,
    });

    console.log(`[SeedAdmin] Admin account created successfully (role: ${role}).`);
  } catch (err) {
    console.error(`[SeedAdmin] Failed to create admin account: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
