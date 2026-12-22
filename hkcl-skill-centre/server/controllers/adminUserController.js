import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import { hashPassword } from '../utils/password.js';
import { isDbConnected } from '../config/db.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = new Set(['super_admin', 'editor']);
const MIN_PASSWORD_LENGTH = 10;

export async function listAdmins(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const admins = await Admin.find({}).select('-passwordHash').sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      admins: admins.map((a) => (typeof a.toSafeObject === 'function' ? a.toSafeObject() : a)),
    });
  } catch (err) {
    console.error('[AdminUsers] List error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load admin accounts.' });
  }
}

export async function createAdmin(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const role = typeof req.body?.role === 'string' ? req.body.role.trim() : 'editor';

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      });
    }
    if (!VALID_ROLES.has(role)) {
      return res.status(400).json({ success: false, message: 'Role must be super_admin or editor.' });
    }

    const existing = await Admin.findOne({ email }).select('_id');
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An admin account with this email already exists.',
      });
    }

    const passwordHash = await hashPassword(password);
    const created = await Admin.create({
      name: name.slice(0, 100),
      email,
      passwordHash,
      role,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Admin account created successfully.',
      admin: created.toSafeObject(),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An admin account with this email already exists.',
      });
    }
    console.error('[AdminUsers] Create error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to create admin account.' });
  }
}

export async function updateAdmin(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid admin ID.' });
    }

    const hasActive = Object.prototype.hasOwnProperty.call(req.body || {}, 'isActive');
    const hasRole = Object.prototype.hasOwnProperty.call(req.body || {}, 'role');

    if (!hasActive && !hasRole) {
      return res.status(400).json({ success: false, message: 'Provide isActive or role to update.' });
    }

    const target = await Admin.findById(id).select('-passwordHash');
    if (!target) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    const isSelf = String(target._id) === String(req.admin._id);
    const nextIsActive = hasActive ? Boolean(req.body.isActive) : target.isActive;
    const nextRole = hasRole ? String(req.body.role || '').trim() : target.role;

    if (hasRole && !VALID_ROLES.has(nextRole)) {
      return res.status(400).json({ success: false, message: 'Role must be super_admin or editor.' });
    }

    if (isSelf && hasActive && nextIsActive === false) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account.',
      });
    }

    if (isSelf && hasRole && nextRole !== 'super_admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove your own super_admin role.',
      });
    }

    // Prevent disabling or demoting the last active super_admin
    const losingSuperAdmin =
      target.role === 'super_admin' &&
      target.isActive === true &&
      (nextIsActive === false || nextRole !== 'super_admin');

    if (losingSuperAdmin) {
      const otherActiveSuperAdmins = await Admin.countDocuments({
        _id: { $ne: target._id },
        role: 'super_admin',
        isActive: true,
      });
      if (otherActiveSuperAdmins === 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot disable or demote the last active super_admin.',
        });
      }
    }

    target.isActive = nextIsActive;
    target.role = nextRole;
    await target.save();

    return res.status(200).json({
      success: true,
      message: 'Admin account updated successfully.',
      admin: target.toSafeObject(),
    });
  } catch (err) {
    console.error('[AdminUsers] Update error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update admin account.' });
  }
}
