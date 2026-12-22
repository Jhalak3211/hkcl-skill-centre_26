import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';

export default function AdminLogin() {
  const { isAuthenticated, login, sessionMessage, clearSessionMessage } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    if (sessionMessage) clearSessionMessage();

    try {
      await login({ email: cleanEmail, password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo title="Admin Login" path="/admin/login" noindex />

      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F3] px-4 py-12 text-[#252E30]">
        <div className="w-full max-w-md rounded-2xl border border-[#252E30]/15 bg-white p-7 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#236B79] text-[#FAF7F3]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-semibold text-[#252E30]">
                HKCL Skill Centre
              </h1>
              <p className="text-xs font-medium text-[#526063]">Admin Portal Sign In</p>
            </div>
          </div>

          {sessionMessage && !error && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              {sessionMessage}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-[#252E30]">
                Email Address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="admin@example.org"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3] px-4 text-sm text-[#252E30] placeholder:text-[#526063]/60 focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-[#252E30]">
                Password
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your password"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3] px-4 text-sm text-[#252E30] placeholder:text-[#526063]/60 focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#236B79] px-5 py-2.5 text-sm font-semibold text-[#FAF7F3] transition-colors hover:bg-[#252E30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] focus-visible:ring-offset-2 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in…</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-[#252E30]/10 pt-4 text-center">
            <p className="text-xs text-[#526063]">
              Authorized personnel only. Session tokens are stored in memory for the current tab only.
            </p>
            <Link
              to="/"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#236B79] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Website</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
