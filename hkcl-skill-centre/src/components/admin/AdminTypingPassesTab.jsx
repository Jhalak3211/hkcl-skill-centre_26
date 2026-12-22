import { useCallback, useEffect, useState } from 'react';
import {
  CalendarPlus,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'expiring', label: 'Expiring Soon (≤5d)' },
  { id: 'expired', label: 'Expired' },
  { id: 'revoked', label: 'Revoked' },
];

const EMPTY_FORM = {
  studentName: '',
  phone: '',
  durationPreset: '30',
  customDate: '',
  amountPaid: '',
  paymentMode: 'cash',
  maxDevices: '2',
  notes: '',
};

function computeValidUntil(preset, customDate) {
  if (preset === 'custom' && customDate) {
    return new Date(`${customDate}T23:59:59.999Z`).toISOString();
  }
  const days = Number(preset) || 30;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

function getPassBadge(pass) {
  if (!pass.isActive) return { label: 'Revoked', cls: 'bg-slate-200 text-slate-700' };
  const msLeft = new Date(pass.validUntil).getTime() - Date.now();
  if (msLeft <= 0) return { label: 'Expired', cls: 'bg-rose-50 text-rose-800' };
  if (msLeft <= 5 * 24 * 60 * 60 * 1000) return { label: 'Expiring', cls: 'bg-amber-50 text-amber-800' };
  return { label: 'Active', cls: 'bg-emerald-50 text-emerald-800' };
}

function buildWhatsAppHref(pass, oneTimePassword = '') {
  let digits = String(pass.phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const url = `${origin}/typing-test`;
  const idLabel = pass.studentId || pass.code;
  const pwdLine = oneTimePassword ? `\nPassword: ${oneTimePassword}` : '';
  const text = `Hello ${pass.studentName}, your HKCL Skill Centre Typing Lab login:\nStudent ID: ${idLabel}${pwdLine}\nValid till: ${formatDate(pass.validUntil)}\nLogin here: ${url}`;
  return digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export default function AdminTypingPassesTab() {
  const { token, admin } = useAdminAuth();
  const canDelete = admin?.role === 'super_admin';

  const [passes, setPasses] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [oneTimeCreds, setOneTimeCreds] = useState(null); // { pass, password }

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState('');

  // Change / Reset Password modal state
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [customPassword, setCustomPassword] = useState('');
  const [showCustomPassword, setShowCustomPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Extend Validity modal state (with confirmation step)
  const [extendTarget, setExtendTarget] = useState(null);
  const [extendPreset, setExtendPreset] = useState('30');
  const [extendCustomDays, setExtendCustomDays] = useState('30');
  const [extendConfirmStep, setExtendConfirmStep] = useState(false);
  const [extendSaving, setExtendSaving] = useState(false);
  const [extendError, setExtendError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadPasses = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ status: statusFilter, limit: '50' });
    if (debouncedSearch) params.set('search', debouncedSearch);
    try {
      const res = await apiRequest(`/admin/typing/passes?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load student accounts.');
      setPasses(Array.isArray(res.passes) ? res.passes : []);
    } catch (err) {
      setError(err.message || 'Unable to load student accounts.');
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, debouncedSearch]);

  useEffect(() => {
    loadPasses();
  }, [loadPasses]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (form.studentName.trim().length < 2) {
      setFormError('Student name must be at least 2 characters.');
      return;
    }
    if (form.durationPreset === 'custom' && !form.customDate) {
      setFormError('Please pick a valid custom expiry date.');
      return;
    }

    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      const res = await apiRequest('/admin/typing/passes', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          studentName: form.studentName.trim(),
          phone: form.phone.trim(),
          validUntil: computeValidUntil(form.durationPreset, form.customDate),
          amountPaid: Number(form.amountPaid) || 0,
          paymentMode: form.paymentMode,
          maxDevices: Number(form.maxDevices) || 2,
          notes: form.notes.trim(),
        }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to create student account.');
      setModalOpen(false);
      setForm(EMPTY_FORM);
      setOneTimeCreds({ pass: res.pass, password: res.initialPassword });
      setNotice(`Student account created: ${res.pass?.studentId}. Save/share the password below now — it is shown once.`);
      loadPasses();
    } catch (err) {
      setFormError(err.message || 'Unable to create student account.');
    } finally {
      setSaving(false);
    }
  };

  const openPasswordModal = (pass) => {
    setPasswordTarget(pass);
    setCustomPassword('');
    setShowCustomPassword(false);
    setPasswordError('');
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!passwordTarget || passwordSaving) return;

    const trimmed = customPassword.trim();
    if (trimmed.length > 0 && (trimmed.length < 6 || trimmed.length > 64)) {
      setPasswordError('Password must be between 6 and 64 characters, or leave blank to auto-generate.');
      return;
    }

    setPasswordSaving(true);
    setPasswordError('');
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/typing/passes/${passwordTarget._id}/reset-password`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(trimmed.length > 0 ? { password: trimmed } : {}),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to change password.');
      setOneTimeCreds({ pass: res.pass, password: res.newPassword });
      setNotice(
        trimmed.length > 0
          ? `Password changed for ${res.pass?.studentId}. Old devices signed out.`
          : `Password reset for ${res.pass?.studentId}. Old devices signed out.`
      );
      setPasswordTarget(null);
      setCustomPassword('');
      loadPasses();
    } catch (err) {
      setPasswordError(err.message || 'Unable to change password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const openExtendModal = (pass) => {
    setExtendTarget(pass);
    setExtendPreset('30');
    setExtendCustomDays('30');
    setExtendConfirmStep(false);
    setExtendError('');
  };

  const getExtendDays = () => {
    const raw = extendPreset === 'custom' ? Number(extendCustomDays) : Number(extendPreset);
    return Number.isFinite(raw) ? Math.floor(raw) : 0;
  };

  const getProjectedExpiry = (pass, days) => {
    if (!pass || days <= 0) return null;
    const baseTime = Math.max(Date.now(), new Date(pass.validUntil).getTime());
    return new Date(baseTime + days * 24 * 60 * 60 * 1000).toISOString();
  };

  const handleExtendSubmit = async (e) => {
    e.preventDefault();
    if (!extendTarget || extendSaving) return;

    const days = getExtendDays();
    if (days < 1 || days > 365) {
      setExtendError('Please enter a valid number of days between 1 and 365.');
      return;
    }

    if (!extendConfirmStep) {
      setExtendError('');
      setExtendConfirmStep(true);
      return;
    }

    setExtendSaving(true);
    setExtendError('');
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/typing/passes/${extendTarget._id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ extendDays: days }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to extend validity.');
      const idLabel = extendTarget.studentId || extendTarget.code;
      setNotice(`Extended ${idLabel} by ${days} ${days === 1 ? 'day' : 'days'} (valid till ${formatDate(res.pass?.validUntil)}).`);
      setExtendTarget(null);
      setExtendConfirmStep(false);
      loadPasses();
    } catch (err) {
      setExtendError(err.message || 'Unable to extend validity.');
    } finally {
      setExtendSaving(false);
    }
  };

  const quickUpdate = async (pass, payload, successMsg) => {
    setBusyId(pass._id);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/typing/passes/${pass._id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to update account.');
      setNotice(successMsg);
      loadPasses();
    } catch (err) {
      setError(err.message || 'Unable to update account.');
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/typing/passes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete account.');
      setConfirmDeleteId(null);
      setNotice('Student account deleted.');
      loadPasses();
    } catch (err) {
      setError(err.message || 'Unable to delete account.');
    } finally {
      setBusyId('');
    }
  };

  const copyCreds = () => {
    if (!oneTimeCreds) return;
    const text = `Student ID: ${oneTimeCreds.pass.studentId}\nPassword: ${oneTimeCreds.password}`;
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  return (
    <div className="space-y-4">
      {/* One-time credentials reveal card (never stored in plaintext) */}
      {oneTimeCreds && (
        <div role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold">One-Time Login Credentials — {oneTimeCreds.pass.studentName}</p>
              <p className="mt-1 font-mono text-xs sm:text-sm">
                Student ID: <strong>{oneTimeCreds.pass.studentId}</strong> · Password:{' '}
                <strong>{oneTimeCreds.password}</strong>
              </p>
              <p className="mt-1 text-xs text-amber-900/80">
                Copy or send on WhatsApp now. This password is hashed in MongoDB and will not be shown again.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyCreds}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-amber-400 bg-white px-2.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </button>
              <a
                href={buildWhatsAppHref(oneTimeCreds.pass, oneTimeCreds.password)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setOneTimeCreds(null)}
                aria-label="Dismiss credentials"
                className="rounded-lg p-1 text-amber-900 hover:bg-amber-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#252E30]/12 bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`min-h-8 rounded-full px-3 text-xs font-semibold ${
                statusFilter === s.id
                  ? 'bg-[#236B79] text-[#FAF7F3]'
                  : 'bg-[#FAF7F3] text-[#252E30] hover:bg-[#F4E9DF]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#526063]" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, Student ID…"
              className="min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] pl-8 pr-3 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError('');
              setModalOpen(true);
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#236B79] px-3.5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create Student</span>
          </button>
        </div>
      </div>

      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[#252E30]/12 bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#526063]">Loading student accounts…</div>
        ) : passes.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#526063]">No student accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Valid Till</th>
                  <th className="px-4 py-3">Devices</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252E30]/10">
                {passes.map((p) => {
                  const badge = getPassBadge(p);
                  const isBusy = busyId === p._id;
                  return (
                    <tr key={p._id} className="hover:bg-[#FAF7F3]/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#252E30]">{p.studentName}</p>
                        <p className="text-xs tabular-nums text-[#526063]">
                          {p.phone || '—'} · ₹{p.amountPaid ?? 0} ({p.paymentMode})
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#236B79]">
                        {p.studentId || p.code}
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums text-[#252E30]">
                        {formatDate(p.validUntil)}
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums text-[#526063]">
                        {p.devicesUsed}/{p.maxDevices}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openPasswordModal(p)}
                            title="Change or reset password & sign out old devices"
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                          >
                            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Change Pwd</span>
                          </button>
                          <a
                            href={buildWhatsAppHref(p)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Share Student ID via WhatsApp"
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Share</span>
                          </a>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openExtendModal(p)}
                            title="Extend student account validity"
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2] disabled:opacity-50"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Extend</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || p.devicesUsed === 0}
                            onClick={() => quickUpdate(p, { resetDevices: true }, `Devices reset for ${p.studentId || p.code}.`)}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2 text-xs font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-40"
                            title="Reset registered devices"
                          >
                            <RefreshCw className="h-3 w-3" aria-hidden="true" />
                            <span>Devices</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              quickUpdate(
                                p,
                                { isActive: !p.isActive },
                                p.isActive ? `Revoked ${p.studentId || p.code}.` : `Activated ${p.studentId || p.code}.`
                              )
                            }
                            className="inline-flex min-h-8 items-center rounded-lg border border-[#252E30]/15 bg-white px-2 text-xs font-semibold text-[#526063] hover:bg-[#FAF7F3] disabled:opacity-50"
                          >
                            {p.isActive ? 'Revoke' : 'Activate'}
                          </button>
                          {canDelete &&
                            (confirmDeleteId === p._id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDelete(p._id)}
                                  className="min-h-8 rounded-lg bg-rose-600 px-2 text-xs font-semibold text-white"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-8 rounded-lg border px-2 text-xs"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p._id)}
                                aria-label={`Delete account ${p.studentId || p.code}`}
                                className="inline-flex min-h-8 items-center rounded-lg border border-rose-200 px-2 text-rose-700 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Student Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create student typing account"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
              <h2 className="font-display text-lg font-semibold text-[#252E30]">Create Student Account</h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close" className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF]">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                {formError}
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#252E30]">Student Name *</label>
                <input required value={form.studentName} onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252E30]">Phone (for WhatsApp)</label>
                <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="10-digit mobile" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252E30]">Duration *</label>
                <select value={form.durationPreset} onChange={(e) => setForm((p) => ({ ...p, durationPreset: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                  <option value="7">7 Days</option>
                  <option value="30">30 Days</option>
                  <option value="90">90 Days</option>
                  <option value="custom">Custom Date</option>
                </select>
              </div>
              {form.durationPreset === 'custom' && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Expiry Date *</label>
                  <input type="date" required value={form.customDate} onChange={(e) => setForm((p) => ({ ...p, customDate: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#252E30]">Amount Paid (₹)</label>
                <input type="number" min="0" value={form.amountPaid} onChange={(e) => setForm((p) => ({ ...p, amountPaid: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252E30]">Payment Mode</label>
                <select value={form.paymentMode} onChange={(e) => setForm((p) => ({ ...p, paymentMode: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#252E30]">Max Devices</label>
                <select value={form.maxDevices} onChange={(e) => setForm((p) => ({ ...p, maxDevices: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                  <option value="1">1 Device</option>
                  <option value="2">2 Devices</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#252E30]">Notes</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[#252E30]/10 pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] disabled:opacity-60">
                {saving ? 'Creating…' : 'Create Student ID'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Change / Reset Student Password Modal */}
      {passwordTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Change student password"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
          onClick={() => !passwordSaving && setPasswordTarget(null)}
        >
          <form
            onSubmit={handleResetPassword}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#252E30]/15 bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#252E30]">Change Student Password</h2>
                <p className="mt-0.5 text-xs text-[#526063]">
                  {passwordTarget.studentName} ·{' '}
                  <span className="font-mono font-semibold text-[#236B79]">
                    {passwordTarget.studentId || passwordTarget.code}
                  </span>
                </p>
              </div>
              <button
                type="button"
                disabled={passwordSaving}
                onClick={() => setPasswordTarget(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF] disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {passwordError && (
              <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                {passwordError}
              </div>
            )}

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="student-new-password" className="block text-xs font-semibold text-[#252E30]">
                  New Password (optional)
                </label>
                <div className="relative mt-1">
                  <input
                    id="student-new-password"
                    type={showCustomPassword ? 'text' : 'password'}
                    value={customPassword}
                    onChange={(e) => {
                      setCustomPassword(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    placeholder="Enter 6–64 chars or leave blank to auto-generate"
                    autoComplete="new-password"
                    maxLength={64}
                    className="min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] pl-3 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCustomPassword((v) => !v)}
                    aria-label={showCustomPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#526063] hover:text-[#252E30]"
                  >
                    {showCustomPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-[#526063]">
                  Leave blank to auto-generate a secure 8-character password. Saving signs out all old devices immediately.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[#252E30]/10 pt-4">
              <button
                type="button"
                disabled={passwordSaving}
                onClick={() => setPasswordTarget(null)}
                className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={passwordSaving}
                className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60"
              >
                {passwordSaving
                  ? 'Saving…'
                  : customPassword.trim().length > 0
                  ? 'Save Password'
                  : 'Auto-Generate & Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Extend Validity Modal (with Confirmation Step) */}
      {extendTarget && (() => {
        const days = getExtendDays();
        const projectedIso = getProjectedExpiry(extendTarget, days);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Extend student validity"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
            onClick={() => !extendSaving && setExtendTarget(null)}
          >
            <form
              onSubmit={handleExtendSubmit}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[#252E30]/15 bg-white p-6"
            >
              <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#252E30]">Extend Student Validity</h2>
                  <p className="mt-0.5 text-xs text-[#526063]">
                    {extendTarget.studentName} ·{' '}
                    <span className="font-mono font-semibold text-[#236B79]">
                      {extendTarget.studentId || extendTarget.code}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={extendSaving}
                  onClick={() => setExtendTarget(null)}
                  aria-label="Close"
                  className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF] disabled:opacity-50"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {extendError && (
                <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                  {extendError}
                </div>
              )}

              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-[#252E30]/12 bg-[#FAF7F3] px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-[#526063]">Current expiry</span>
                  <span className="font-semibold tabular-nums text-[#252E30]">
                    {formatDate(extendTarget.validUntil)}
                  </span>
                </div>

                {!extendConfirmStep ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#252E30]">Extend by</label>
                      <div className="mt-1.5 grid grid-cols-3 gap-2">
                        {[
                          { id: '7', label: '7 Days' },
                          { id: '15', label: '15 Days' },
                          { id: '30', label: '30 Days' },
                          { id: '60', label: '60 Days' },
                          { id: '90', label: '90 Days' },
                          { id: 'custom', label: 'Custom' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setExtendPreset(opt.id);
                              setExtendError('');
                            }}
                            className={`min-h-9 rounded-lg border text-xs font-semibold transition-colors ${
                              extendPreset === opt.id
                                ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                                : 'border-[#252E30]/15 bg-[#FAF7F3] text-[#252E30] hover:bg-[#F4E9DF]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {extendPreset === 'custom' && (
                      <div>
                        <label htmlFor="extend-custom-days" className="block text-xs font-semibold text-[#252E30]">
                          Number of days (1–365)
                        </label>
                        <input
                          id="extend-custom-days"
                          type="number"
                          min="1"
                          max="365"
                          required
                          value={extendCustomDays}
                          onChange={(e) => {
                            setExtendCustomDays(e.target.value);
                            if (extendError) setExtendError('');
                          }}
                          className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums"
                        />
                      </div>
                    )}

                    {projectedIso && (
                      <div className="flex items-center justify-between rounded-xl border border-[#236B79]/25 bg-[#E6F0F2]/60 px-3.5 py-2.5 text-xs">
                        <span className="font-medium text-[#236B79]">New expiry date</span>
                        <span className="font-semibold tabular-nums text-[#236B79]">
                          {formatDate(projectedIso)}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                    <p className="font-semibold">Confirm validity extension</p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-900">
                      Extend <strong>{extendTarget.studentName}</strong> (
                      <span className="font-mono font-semibold">{extendTarget.studentId || extendTarget.code}</span>) by{' '}
                      <strong>
                        {days} {days === 1 ? 'day' : 'days'}
                      </strong>
                      ? New expiry date will be <strong>{formatDate(projectedIso)}</strong>.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-[#252E30]/10 pt-4">
                <button
                  type="button"
                  disabled={extendSaving}
                  onClick={() => (extendConfirmStep ? setExtendConfirmStep(false) : setExtendTarget(null))}
                  className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold disabled:opacity-50"
                >
                  {extendConfirmStep ? 'Back' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={extendSaving}
                  className={`min-h-9 rounded-lg px-5 text-xs font-semibold text-[#FAF7F3] disabled:opacity-60 ${
                    extendConfirmStep
                      ? 'bg-emerald-700 hover:bg-emerald-800'
                      : 'bg-[#236B79] hover:bg-[#252E30]'
                  }`}
                >
                  {extendSaving
                    ? 'Extending…'
                    : extendConfirmStep
                    ? `Confirm +${days} ${days === 1 ? 'Day' : 'Days'}`
                    : 'Continue'}
                </button>
              </div>
            </form>
          </div>
        );
      })()}
    </div>
  );
}
