import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/**
 * Hashes a plaintext password using Node.js crypto.scrypt with a unique random salt.
 * Stored format: `scrypt$<saltHex>$<hashHex>`
 */
export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('Password must be a non-empty string.');
  }
  const salt = crypto.randomBytes(SALT_LENGTH).toString('hex');
  const derivedKey = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

/**
 * Verifies a plaintext password against a stored `scrypt$<salt>$<hash>` string
 * using constant-time comparison.
 */
export async function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string') {
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) {
    return false;
  }

  try {
    const derivedKey = await scryptAsync(password, salt, KEY_LENGTH);
    const originalBuf = Buffer.from(originalHex, 'hex');
    if (derivedKey.length !== originalBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(derivedKey, originalBuf);
  } catch {
    return false;
  }
}
