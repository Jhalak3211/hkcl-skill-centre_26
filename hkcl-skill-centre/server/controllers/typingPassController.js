import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import TypingPass, {
  generateReadablePassword,
  generateStudentId,
  generateTypingPassCode,
  hashDeviceToken,
} from '../models/TypingPass.js';
import TypingDemoUsage from '../models/TypingDemoUsage.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { getJwtSecret } from '../middleware/adminAuth.js';
import { isDbConnected } from '../config/db.js';

const PAYMENT_MODES = ['cash', 'upi', 'other'];
const VALID_STATUS_FILTERS = ['all', 'active', 'expiring', 'expired', 'revoked'];
const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
const DAILY_DEMO_LIMIT = 1;
const STUDENT_COOKIE = 'hkcl_student_token';
const DEMO_COOKIE = 'hkcl_demo_vid';
const isProduction = process.env.NODE_ENV === 'production';

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

function getClientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || 'unknown').trim();
}

function getCookieSecret() {
  return getJwtSecret() || 'hkcl-demo-ephemeral-local';
}

function signDemoCookie(vid) {
  const sig = crypto
    .createHmac('sha256', getCookieSecret())
    .update(vid)
    .digest('hex')
    .slice(0, 24);
  return `${vid}.${sig}`;
}

function verifyDemoCookie(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const parts = raw.split('.');
  if (parts.length !== 2) return null;
  const [vid, sig] = parts;
  if (!vid || !sig) return null;
  const expected = crypto
    .createHmac('sha256', getCookieSecret())
    .update(vid)
    .digest('hex')
    .slice(0, 24);
  try {
    const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    return ok ? vid : null;
  } catch {
    return null;
  }
}

function resolveDemoKeys(req, res) {
  const cookies = parseCookies(req);
  let vid = verifyDemoCookie(cookies[DEMO_COOKIE]);
  if (!vid) {
    vid = crypto.randomBytes(16).toString('hex');
    const signed = signDemoCookie(vid);
    const cookieParts = [
      `${DEMO_COOKIE}=${encodeURIComponent(signed)}`,
      'Path=/',
      'HttpOnly',
      isProduction ? 'SameSite=None' : 'SameSite=Lax',
      `Max-Age=${7 * 24 * 60 * 60}`,
    ];
    if (isProduction) cookieParts.push('Secure');
    res.append('Set-Cookie', cookieParts.join('; '));
  }

  const ip = getClientIp(req);
  const cookieKey = `ck:${hashDeviceToken(vid)}`;
  const ipKey = `ip:${hashDeviceToken(ip)}`;
  return { cookieKey, ipKey };
}

function setStudentSessionCookie(res, token) {
  const parts = [
    `${STUDENT_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    isProduction ? 'SameSite=None' : 'SameSite=Lax',
    `Max-Age=${7 * 24 * 60 * 60}`,
  ];
  if (isProduction) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

function clearStudentSessionCookie(res) {
  const parts = [
    `${STUDENT_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    isProduction ? 'SameSite=None' : 'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isProduction) parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

function signStudentToken({ passId, studentId, deviceHash }) {
  const secret = getJwtSecret();
  if (!secret) throw new Error('JWT_SECRET_MISSING');
  return jwt.sign(
    {
      sub: String(passId),
      studentId,
      deviceHash,
      type: 'student_access',
    },
    secret,
    { algorithm: 'HS256', expiresIn: '7d' }
  );
}

function extractStudentToken(req) {
  const cookies = parseCookies(req);
  if (cookies[STUDENT_COOKIE]) return cookies[STUDENT_COOKIE];
  const auth = req.headers?.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return '';
}

function toSafePass(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    _id: obj._id,
    studentId: obj.studentId || '',
    code: obj.code || '',
    studentName: obj.studentName,
    phone: obj.phone || '',
    validUntil: obj.validUntil,
    isActive: obj.isActive,
    amountPaid: obj.amountPaid ?? 0,
    paymentMode: obj.paymentMode || 'cash',
    maxDevices: obj.maxDevices ?? 2,
    devicesUsed: Array.isArray(obj.sessionHashes) ? obj.sessionHashes.length : 0,
    notes: obj.notes || '',
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

/**
 * Checks whether the current request has a valid Student JWT session (cookie or bearer)
 * OR a valid legacy x-typing-code + x-device-token header pair.
 */
export async function validateStudentSession(req) {
  const secret = getJwtSecret();
  const token = extractStudentToken(req);

  if (token && secret) {
    try {
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
      if (decoded?.type === 'student_access' && decoded?.sub && decoded?.deviceHash) {
        const pass = await TypingPass.findById(decoded.sub).lean();
        if (
          pass &&
          pass.isActive &&
          new Date(pass.validUntil).getTime() > Date.now() &&
          Array.isArray(pass.sessionHashes) &&
          pass.sessionHashes.includes(decoded.deviceHash)
        ) {
          return pass;
        }
      }
    } catch {
      // Invalid or expired token
    }
  }

  // Legacy code fallback (keeps older codes working)
  const code = String(req.headers['x-typing-code'] || '').trim().toUpperCase();
  const deviceToken = String(req.headers['x-device-token'] || '').trim();
  if (code && deviceToken) {
    const pass = await TypingPass.findOne({ code }).lean();
    if (
      pass &&
      pass.isActive &&
      new Date(pass.validUntil).getTime() > Date.now() &&
      Array.isArray(pass.sessionHashes) &&
      pass.sessionHashes.includes(hashDeviceToken(deviceToken))
    ) {
      return pass;
    }
  }

  return null;
}

export async function validatePassHeaders(req) {
  return Boolean(await validateStudentSession(req));
}

// ── Public Server-Side Free Demo Tracker ─────────────────────────────────────

export async function getDemoStatus(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Demo tracking unavailable.' });
    }
    const { cookieKey, ipKey } = resolveDemoKeys(req, res);
    const date = getTodayIST();

    const rows = await TypingDemoUsage.find({
      visitorKey: { $in: [cookieKey, ipKey] },
      date,
    }).lean();

    const used = rows.reduce((max, r) => Math.max(max, r.count || 0), 0);
    return res.status(200).json({
      success: true,
      used,
      remaining: Math.max(0, DAILY_DEMO_LIMIT - used),
      limit: DAILY_DEMO_LIMIT,
      date,
    });
  } catch (err) {
    console.error('[TypingDemo] Status error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to check demo status.' });
  }
}

export async function consumeDemo(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Demo tracking unavailable.' });
    }
    const { cookieKey, ipKey } = resolveDemoKeys(req, res);
    const date = getTodayIST();

    const existingRows = await TypingDemoUsage.find({
      visitorKey: { $in: [cookieKey, ipKey] },
      date,
    }).lean();

    const currentMax = existingRows.reduce((max, r) => Math.max(max, r.count || 0), 0);
    if (currentMax >= DAILY_DEMO_LIMIT) {
      return res.status(429).json({
        success: false,
        allowed: false,
        used: currentMax,
        remaining: 0,
        limit: DAILY_DEMO_LIMIT,
        date,
        message: `Daily free demo limit reached (${DAILY_DEMO_LIMIT} of ${DAILY_DEMO_LIMIT} used). Log in with your HKCL Student ID to continue.`,
      });
    }

    const nextCount = currentMax + 1;
    await Promise.all(
      [cookieKey, ipKey].map((key) =>
        TypingDemoUsage.findOneAndUpdate(
          { visitorKey: key, date },
          {
            $set: { count: nextCount, updatedAt: new Date() },
            $setOnInsert: { visitorKey: key, date },
          },
          { upsert: true, new: true }
        )
      )
    );

    return res.status(200).json({
      success: true,
      allowed: true,
      used: nextCount,
      remaining: Math.max(0, DAILY_DEMO_LIMIT - nextCount),
      limit: DAILY_DEMO_LIMIT,
      date,
    });
  } catch (err) {
    console.error('[TypingDemo] Consume error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to start demo session.' });
  }
}

// ── Public Student ID + Password Auth ────────────────────────────────────────

export async function loginStudent(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Authentication service is temporarily unavailable.' });
    }
    if (!getJwtSecret()) {
      return res.status(500).json({ success: false, message: 'Server authentication is not configured.' });
    }

    const studentId = typeof req.body?.studentId === 'string' ? req.body.studentId.trim().toUpperCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const incomingToken = typeof req.body?.deviceToken === 'string' ? req.body.deviceToken.trim() : '';

    if (!studentId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Student ID and password are required.',
      });
    }

    const pass = await TypingPass.findOne({ studentId }).select('+passwordHash');
    if (!pass || !pass.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Student ID or password.',
      });
    }

    const validPassword = await verifyPassword(password, pass.passwordHash);
    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Student ID or password.',
      });
    }

    if (!pass.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been revoked. Contact HKCL Skill Centre.',
      });
    }

    if (new Date(pass.validUntil).getTime() <= Date.now()) {
      return res.status(403).json({
        success: false,
        message: 'Your typing lab subscription has expired. Contact HKCL Skill Centre to renew.',
      });
    }

    const hashes = Array.isArray(pass.sessionHashes) ? pass.sessionHashes : [];
    let deviceToken = incomingToken;
    let deviceHash = deviceToken ? hashDeviceToken(deviceToken) : '';

    if (!deviceHash || !hashes.includes(deviceHash)) {
      if (hashes.length >= pass.maxDevices) {
        return res.status(403).json({
          success: false,
          message: 'Device limit reached for this account. Contact HKCL Skill Centre to reset.',
        });
      }
      if (!deviceToken) deviceToken = crypto.randomBytes(24).toString('hex');
      deviceHash = hashDeviceToken(deviceToken);
      pass.sessionHashes.push(deviceHash);
      await pass.save();
    }

    const studentToken = signStudentToken({
      passId: pass._id,
      studentId: pass.studentId,
      deviceHash,
    });
    setStudentSessionCookie(res, studentToken);

    return res.status(200).json({
      success: true,
      valid: true,
      studentId: pass.studentId,
      studentName: pass.studentName,
      validUntil: pass.validUntil,
      deviceToken,
      studentToken,
    });
  } catch (err) {
    console.error('[TypingAuth] Login error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to sign in right now.' });
  }
}

export async function logoutStudent(req, res) {
  clearStudentSessionCookie(res);
  return res.status(200).json({ success: true, message: 'Signed out.' });
}

export async function getStudentMe(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, authenticated: false, message: 'Database unavailable.' });
    }
    const pass = await validateStudentSession(req);
    if (!pass) {
      clearStudentSessionCookie(res);
      return res.status(401).json({ success: false, authenticated: false, message: 'Not authenticated.' });
    }
    return res.status(200).json({
      success: true,
      authenticated: true,
      studentId: pass.studentId || pass.code,
      studentName: pass.studentName,
      validUntil: pass.validUntil,
    });
  } catch (err) {
    console.error('[TypingAuth] Me error:', err.message);
    return res.status(500).json({ success: false, authenticated: false, message: 'Session check failed.' });
  }
}

// ── Legacy Code Verify Endpoint (backward compatibility) ─────────────────────

export async function verifyTypingPass(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, valid: false, message: 'Access pass service is temporarily unavailable.' });
    }

    const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    const incomingToken = typeof req.body?.deviceToken === 'string' ? req.body.deviceToken.trim() : '';

    if (!code || code.length < 6) {
      return res.status(400).json({ success: false, valid: false, message: 'Please enter a valid HKCL access code.' });
    }

    const pass = await TypingPass.findOne({ $or: [{ code }, { studentId: code }] });
    if (!pass) {
      return res.status(404).json({ success: false, valid: false, message: 'Access code not found.' });
    }
    if (!pass.isActive) {
      return res.status(403).json({ success: false, valid: false, message: 'This access code has been revoked.' });
    }
    if (new Date(pass.validUntil).getTime() <= Date.now()) {
      return res.status(403).json({ success: false, valid: false, message: 'This access code has expired.' });
    }

    let deviceToken = incomingToken;
    const hashes = Array.isArray(pass.sessionHashes) ? pass.sessionHashes : [];
    if (deviceToken && hashes.includes(hashDeviceToken(deviceToken))) {
      return res.status(200).json({
        success: true,
        valid: true,
        code: pass.code || pass.studentId,
        studentName: pass.studentName,
        validUntil: pass.validUntil,
        deviceToken,
      });
    }

    if (hashes.length >= pass.maxDevices) {
      return res.status(403).json({
        success: false,
        valid: false,
        message: 'Device limit reached for this code. Contact HKCL Skill Centre to reset.',
      });
    }

    if (!deviceToken) deviceToken = crypto.randomBytes(24).toString('hex');
    pass.sessionHashes.push(hashDeviceToken(deviceToken));
    await pass.save();

    return res.status(200).json({
      success: true,
      valid: true,
      code: pass.code || pass.studentId,
      studentName: pass.studentName,
      validUntil: pass.validUntil,
      deviceToken,
    });
  } catch (err) {
    console.error('[TypingPass] Verify error:', err.message);
    return res.status(500).json({ success: false, valid: false, message: 'Unable to verify access code right now.' });
  }
}

// ── Admin Student Account Management ─────────────────────────────────────────

export async function listAdminPasses(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }

    const status = typeof req.query.status === 'string' ? req.query.status.trim() : 'all';
    if (!VALID_STATUS_FILTERS.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status filter.' });
    }

    const now = new Date();
    const soon = new Date(now.getTime() + FIVE_DAYS_MS);
    const filter = {};

    if (status === 'active') {
      filter.isActive = true;
      filter.validUntil = { $gt: now };
    } else if (status === 'expiring') {
      filter.isActive = true;
      filter.validUntil = { $gt: now, $lte: soon };
    } else if (status === 'expired') {
      filter.isActive = true;
      filter.validUntil = { $lte: now };
    } else if (status === 'revoked') {
      filter.isActive = false;
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ studentName: rx }, { phone: rx }, { studentId: rx }, { code: rx }];
    }

    const rawPage = Number.parseInt(String(req.query.page ?? '1'), 10);
    const rawLimit = Number.parseInt(String(req.query.limit ?? '25'), 10);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) ? Math.min(50, Math.max(10, rawLimit)) : 25;
    const skip = (page - 1) * limit;

    const [rows, total] = await Promise.all([
      TypingPass.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      TypingPass.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      passes: rows.map(toSafePass),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error('[AdminTypingPass] List error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load student accounts.' });
  }
}

export async function createAdminPass(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }

    const studentName = typeof req.body?.studentName === 'string' ? req.body.studentName.trim() : '';
    if (studentName.length < 2) {
      return res.status(400).json({ success: false, message: 'Student name must be at least 2 characters.' });
    }

    const validUntil = new Date(req.body?.validUntil);
    if (!req.body?.validUntil || Number.isNaN(validUntil.getTime())) {
      return res.status(400).json({ success: false, message: 'A valid expiry date is required.' });
    }

    const paymentMode = PAYMENT_MODES.includes(req.body?.paymentMode) ? req.body.paymentMode : 'cash';
    const amountPaid = Math.max(0, Number(req.body?.amountPaid) || 0);
    const maxDevices = Math.min(5, Math.max(1, Math.floor(Number(req.body?.maxDevices) || 2)));
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 20) : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 1000) : '';

    let studentId = '';
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidate = generateStudentId();
      const exists = await TypingPass.exists({ studentId: candidate });
      if (!exists) {
        studentId = candidate;
        break;
      }
    }
    if (!studentId) {
      return res.status(500).json({ success: false, message: 'Unable to generate unique Student ID.' });
    }

    const initialPassword = generateReadablePassword(8);
    const passwordHash = await hashPassword(initialPassword);
    const code = generateTypingPassCode();

    const created = await TypingPass.create({
      studentId,
      passwordHash,
      code,
      studentName: studentName.slice(0, 120),
      phone,
      validUntil,
      isActive: true,
      amountPaid,
      paymentMode,
      maxDevices,
      sessionHashes: [],
      notes,
      createdBy: req.admin?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: 'Student account created.',
      pass: toSafePass(created),
      initialPassword, // Returned ONCE only — never stored in plain text
    });
  } catch (err) {
    console.error('[AdminTypingPass] Create error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to create student account.' });
  }
}

export async function resetAdminPassPassword(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid student account ID.' });
    }

    const pass = await TypingPass.findById(id);
    if (!pass) {
      return res.status(404).json({ success: false, message: 'Student account not found.' });
    }

    const rawCustomPassword =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    let newPassword;
    if (rawCustomPassword.length > 0) {
      if (rawCustomPassword.length < 6 || rawCustomPassword.length > 64) {
        return res.status(400).json({
          success: false,
          message: 'Password must be between 6 and 64 characters.',
        });
      }
      newPassword = rawCustomPassword;
    } else {
      newPassword = generateReadablePassword(8);
    }

    pass.passwordHash = await hashPassword(newPassword);
    pass.sessionHashes = []; // Immediately sign out all old devices
    if (!pass.studentId) {
      pass.studentId = generateStudentId();
    }
    await pass.save();

    return res.status(200).json({
      success: true,
      message: rawCustomPassword.length > 0
        ? 'Password updated successfully. Old devices have been signed out.'
        : 'Password reset successfully. Old devices have been signed out.',
      pass: toSafePass(pass),
      newPassword, // Returned ONCE only
    });
  } catch (err) {
    console.error('[AdminTypingPass] Reset password error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to reset password.' });
  }
}

export async function updateAdminPass(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid student account ID.' });
    }

    const pass = await TypingPass.findById(id);
    if (!pass) {
      return res.status(404).json({ success: false, message: 'Student account not found.' });
    }

    const body = req.body || {};
    if (Object.prototype.hasOwnProperty.call(body, 'studentName')) {
      const name = typeof body.studentName === 'string' ? body.studentName.trim() : '';
      if (name.length < 2) {
        return res.status(400).json({ success: false, message: 'Student name must be at least 2 characters.' });
      }
      pass.studentName = name.slice(0, 120);
    }
    if (Object.prototype.hasOwnProperty.call(body, 'phone')) {
      pass.phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 20) : '';
    }
    if (Object.prototype.hasOwnProperty.call(body, 'validUntil')) {
      const dt = new Date(body.validUntil);
      if (Number.isNaN(dt.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid expiry date.' });
      }
      pass.validUntil = dt;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'isActive')) {
      pass.isActive = Boolean(body.isActive);
      if (!pass.isActive) {
        pass.sessionHashes = []; // Immediately lock out revoked accounts
      }
    }
    if (Object.prototype.hasOwnProperty.call(body, 'amountPaid')) {
      pass.amountPaid = Math.max(0, Number(body.amountPaid) || 0);
    }
    if (Object.prototype.hasOwnProperty.call(body, 'paymentMode') && PAYMENT_MODES.includes(body.paymentMode)) {
      pass.paymentMode = body.paymentMode;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'maxDevices')) {
      pass.maxDevices = Math.min(5, Math.max(1, Math.floor(Number(body.maxDevices) || 2)));
    }
    if (Object.prototype.hasOwnProperty.call(body, 'notes')) {
      pass.notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';
    }

    if (Number.isFinite(Number(body.extendDays)) && Number(body.extendDays) > 0) {
      const baseTime = Math.max(Date.now(), new Date(pass.validUntil).getTime());
      pass.validUntil = new Date(baseTime + Number(body.extendDays) * 24 * 60 * 60 * 1000);
    }
    if (body.resetDevices === true) {
      pass.sessionHashes = [];
    }

    await pass.save();
    return res.status(200).json({
      success: true,
      message: 'Student account updated.',
      pass: toSafePass(pass),
    });
  } catch (err) {
    console.error('[AdminTypingPass] Update error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update student account.' });
  }
}

export async function deleteAdminPass(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid student account ID.' });
    }

    const deleted = await TypingPass.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Student account not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Student account deleted.',
    });
  } catch (err) {
    console.error('[AdminTypingPass] Delete error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to delete student account.' });
  }
}
