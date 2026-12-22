import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Loader2 } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const MIN_PASSWORD_LENGTH = 10;

export default function AdminAccount() {
  const { admin, token, clearSessionWithMessage } = useAdminAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all password fields.');
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }
    if (newPassword === currentPassword) {
      setError('New password must be different from your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/admin/account/password', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res?.success) {
        throw new Error(res?.message || 'Unable to update password.');
      }

      clearSessionWithMessage(
        'Password updated successfully. Please sign in again with your new password.'
      );
      navigate('/admin/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to update password right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo title="Account Settings | Admin" path="/admin/account" noindex />
      <AdminLayout title="Account Settings">
        <div className="max-w-xl space-y-6">
          <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
            <h2 className="font-display text-base font-semibold text-[#252E30]">
              Signed-In Admin Profile
            </h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-[#526063]">Name</dt>
                <dd className="mt-0.5 font-medium text-[#252E30]">{admin?.name || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#526063]">Role</dt>
                <dd className="mt-0.5 capitalize font-medium text-[#236B79]">
                  {(admin?.role || 'admin').replace('_', ' ')}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-[#526063]">Email</dt>
                <dd className="mt-0.5 font-medium text-[#252E30]">{admin?.email || '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#252E30]/10 pb-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4E9DF] text-[#236B79]">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-[#252E30]">
                  Change Password
                </h2>
                <p className="text-xs text-[#526063]">
                  Changing your password signs out your current session and invalidates older tokens.
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="current-password"
                  className="block text-sm font-medium text-[#252E30]"
                >
                  Current Password
                </label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (error) setError('');
                  }}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3] px-4 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                />
              </div>

              <div>
                <label htmlFor="new-password" className="block text-sm font-medium text-[#252E30]">
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3] px-4 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-[#252E30]"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3] px-4 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#236B79] px-5 py-2.5 text-sm font-semibold text-[#FAF7F3] transition-colors hover:bg-[#252E30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] focus-visible:ring-offset-2 disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Updating…</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </form>
          </section>
        </div>
      </AdminLayout>
    </>
  );
}
