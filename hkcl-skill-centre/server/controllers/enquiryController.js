import Enquiry from '../models/Enquiry.js';
import { isDbConnected } from '../config/db.js';

// In-memory fallback store when MongoDB is unavailable locally
export const memoryEnquiries = [];

function normalizePhone(raw = '') {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

/**
 * POST /api/enquiries
 * Public endpoint to submit a student/lead enquiry.
 */
export async function createEnquiry(req, res) {
  try {
    const {
      name,
      phone,
      email = '',
      course = 'General Enquiry',
      message = '',
      source = 'website',
      landingPage = '',
      utmSource = '',
      utmMedium = '',
      utmCampaign = '',
    } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your full name (at least 2 characters).',
      });
    }

    const cleanPhone = normalizePhone(phone);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian mobile number.',
      });
    }

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const cleanCourse =
      typeof course === 'string' && course.trim() ? course.trim() : 'General Enquiry';
    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 1000) : '';

    // Prevent rapid duplicate submissions (same phone + course within 2 minutes)
    const twoMinutesAgo = Date.now() - 2 * 60 * 1000;
    const recentInMemory = memoryEnquiries.find(
      (item) =>
        item.phone === cleanPhone &&
        item.course === cleanCourse &&
        new Date(item.createdAt).getTime() > twoMinutesAgo
    );

    if (recentInMemory) {
      return res.status(429).json({
        success: false,
        message: 'Your enquiry was already received just now. Our team will contact you shortly.',
      });
    }

    if (isDbConnected) {
      const recentInDb = await Enquiry.findOne({
        phone: cleanPhone,
        course: cleanCourse,
        createdAt: { $gt: new Date(twoMinutesAgo) },
      }).lean();

      if (recentInDb) {
        return res.status(429).json({
          success: false,
          message: 'Your enquiry was already received just now. Our team will contact you shortly.',
        });
      }
    }

    const now = new Date();
    const record = {
      enquiryId: `ENQ-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      course: cleanCourse,
      message: cleanMessage,
      source: String(source || 'website').trim().slice(0, 80),
      landingPage: String(landingPage || '').trim().slice(0, 200),
      utmSource: String(utmSource || '').trim().slice(0, 100),
      utmMedium: String(utmMedium || '').trim().slice(0, 100),
      utmCampaign: String(utmCampaign || '').trim().slice(0, 120),
      status: 'new',
      createdAt: now.toISOString(),
    };

    let savedRecord = record;

    if (isDbConnected) {
      const created = await Enquiry.create(record);
      savedRecord = created.toObject();
    } else {
      memoryEnquiries.unshift(record);
    }

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully.',
      enquiry: {
        enquiryId: savedRecord.enquiryId,
        name: savedRecord.name,
        phone: savedRecord.phone,
        email: savedRecord.email,
        course: savedRecord.course,
        message: savedRecord.message,
        source: savedRecord.source,
        createdAt: savedRecord.createdAt,
      },
    });
  } catch (error) {
    console.error('[EnquiryController] Error creating enquiry:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to save your enquiry right now. Please try again or call the centre.',
    });
  }
}

/**
 * GET /api/enquiries (and /api/staff/enquiries)
 * Staff-only endpoint to list submitted enquiries.
 */
export async function listEnquiries(req, res) {
  try {
    let enquiries = [...memoryEnquiries];

    if (isDbConnected) {
      enquiries = await Enquiry.find({})
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();
    }

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    console.error('[EnquiryController] Error listing enquiries:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch enquiries.',
    });
  }
}
