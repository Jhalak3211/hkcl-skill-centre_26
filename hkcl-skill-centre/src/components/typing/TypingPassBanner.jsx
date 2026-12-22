import { useState } from 'react';
import { KeyRound, Loader2, LogOut, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import { apiRequest } from '../../services/api.js';

export const TYPING_DEVICE_KEY = 'hkcl_typing_device_token';

export function getOrCreateDeviceToken() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(TYPING_DEVICE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveDeviceToken(token) {
  if (!token) return;
  try {
    window.localStorage.setItem(TYPING_DEVICE_KEY, token);
  } catch {
    // Ignore storage errors gracefully
  }
}

function formatExpiry(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function TypingPassBanner({
  activeStudent,
  demoStatus,
  demoBlockedMessage = '',
  onLoggedIn,
  onLogout,
  compact = false,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const cleanId = studentId.trim().toUpperCase();
    if (!cleanId || !password) {
      setError('Please enter both your Student ID and Password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/typing/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          studentId: cleanId,
          password,
          deviceToken: getOrCreateDeviceToken() || undefined,
        }),
      });
      if (!res?.valid || !res?.studentId) {
        throw new Error(res?.message || 'Invalid Student ID or password.');
      }
      if (res.deviceToken) saveDeviceToken(res.deviceToken);
      setModalOpen(false);
      setStudentId('');
      setPassword('');
      onLoggedIn({
        studentId: res.studentId,
        studentName: res.studentName,
        validUntil: res.validUntil,
        studentToken: res.studentToken || '',
      });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  if (activeStudent) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-xs text-emerald-900">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            <strong>Logged in:</strong> {activeStudent.studentName} ({activeStudent.studentId}) ·
            Valid till {formatExpiry(activeStudent.validUntil)}
          </span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100"
        >
          <LogOut className="h-3 w-3" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    );
  }

  const remaining = demoStatus?.remaining ?? null;
  const limit = demoStatus?.limit ?? 1;
  const limitReached = Boolean(demoBlockedMessage) || remaining === 0;

  return (
    <>
      <div
        className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 ${
          limitReached
            ? 'border-amber-300 bg-amber-50 py-3.5 text-amber-950'
            : compact
              ? 'border-[#236B79]/20 bg-[#F4E9DF]/70 py-3 text-[#252E30]'
              : 'border-[#236B79]/20 bg-[#F4E9DF]/70 py-2.5 text-[#252E30]'
        } text-xs`}
      >
        <p className="max-w-2xl leading-relaxed">
          {limitReached ? (
            <>
              <strong>Daily free demo limit reached (0 of {limit} left today).</strong>{' '}
              {demoBlockedMessage || 'Log in with your HKCL Student ID & Password to unlock full exam passages and 2/5/10/15-min tests.'}
            </>
          ) : compact ? (
            <>
              <strong>Free Demo finished!</strong> Log in with your HKCL Student ID &amp; Password
              to unlock all exam passages (HSSC, SSC, High Court) and full test durations.
            </>
          ) : (
            <>
              <strong>
                Free Demo Mode{remaining !== null ? `: ${remaining} of ${limit} left today` : ''}.
              </strong>{' '}
              Log in with your HKCL Student ID to unlock all passages and full test durations.
            </>
          )}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {limitReached && (
            <>
              <a
                href="https://wa.me/917988919393?text=Hello%20HKCL%20Skill%20Centre%2C%20I%20would%20like%20to%20get%20a%20Typing%20Lab%20Student%20ID."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-8 items-center gap-1 rounded-full bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href="tel:+917988919393"
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#252E30]/20 bg-white px-3 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Call</span>
              </a>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setError('');
              setModalOpen(true);
            }}
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#236B79] px-3.5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Student Login</span>
          </button>
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Student Typing Lab Login"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleLogin}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[#252E30]/15 bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-3">
              <h2 className="font-display text-lg font-semibold text-[#252E30]">Student Login</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-[#526063] hover:bg-[#F4E9DF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#526063]">
              Enter the Student ID and Password issued by HKCL Skill Centre, Sirsa. Need one? Call{' '}
              <a href="tel:+917988919393" className="font-semibold text-[#236B79] underline">
                +91 79889 19393
              </a>
              .
            </p>

            {error && (
              <div role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {error}
              </div>
            )}

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#252E30]">Student ID</label>
                <input
                  autoFocus
                  required
                  value={studentId}
                  onChange={(e) => {
                    setStudentId(e.target.value.toUpperCase());
                    if (error) setError('');
                  }}
                  placeholder="HKCL-ST-XXXX"
                  className="mt-1 min-h-10 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3] px-3.5 font-mono text-sm font-semibold uppercase tracking-wider text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252E30]">Password</label>
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="mt-1 min-h-10 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3] px-3.5 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#236B79] px-4 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? 'Signing in…' : 'Login to Unlock'}</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
