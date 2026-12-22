import crypto from 'node:crypto';
import mongoose from 'mongoose';

// Non-ambiguous uppercase characters (excludes 0, O, 1, I, l)
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PASS_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

export function generateTypingPassCode() {
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `HKCL-TY-${suffix}`;
}

export function generateStudentId() {
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `HKCL-ST-${suffix}`;
}

export function generateReadablePassword(length = 8) {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += PASS_ALPHABET[bytes[i] % PASS_ALPHABET.length];
  }
  return out;
}

export function hashDeviceToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

const typingPassSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      select: false,
      default: '',
    },
    // Kept optional for backward compatibility with legacy code records
    code: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    validUntil: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentMode: {
      type: String,
      enum: ['cash', 'upi', 'other'],
      default: 'cash',
    },
    maxDevices: {
      type: Number,
      default: 2,
      min: 1,
      max: 5,
    },
    sessionHashes: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

typingPassSchema.index({ isActive: 1, validUntil: 1 });
typingPassSchema.index({ createdAt: -1 });

export default mongoose.models.TypingPass ||
  mongoose.model('TypingPass', typingPassSchema);
