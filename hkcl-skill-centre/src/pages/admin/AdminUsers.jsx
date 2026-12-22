import { useCallback, useEffect, useState } from 'react';
import { Plus, ShieldAlert, UserCheck, UserX, X } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'editor',
};

function formatDate(iso) {
  if (!iso) return 'Never';
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function AdminUsers() {
  const { token, admin: currentAdmin } = useAdminAuth();
  const isSuperAdmin = currentAdmin?.role === 'super_admin';

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadAdmins = useCallback(async () => {
    if (!token || !isSuperAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load admin accounts.');
      setAdmins(Array.isArray(res.admins) ? res.admins : []);
    } catch (err) {
      setError(err.message || 'Unable to load admin accounts.');
    } finally {
      setLoading(false);
    }
  }, [token, isSuperAdmin]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (form.name.trim().length < 2) {
      setFormError('Name must be at least 2 characters.');
      return;
    }
    if (form.password.length < 10) {
      setFormError('Password must be at least 10 characters long.');
      return;
    }

    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      const res = await apiRequest('/admin/users', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          role: form.role,
        }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to create admin account.');
      setModalOpen(false);
      setForm(EMPTY_FORM);
      setNotice('Admin account created successfully.');
      loadAdmins();
    } catch (err) {
      setFormError(err.message || 'Unable to create admin account.');
    } finally {
      setSaving(false);
    }
  };

  const patchAdmin = async (target, patch) => {
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/users/${target.id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(patch),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to update admin account.');
      setAdmins((prev) => prev.map((a) => (a.id === res.admin.id ? res.admin : a)));
      setNotice('Admin account updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update admin account.');
    }
  };

  if (!isSuperAdmin) {
    return (
      <>
        <Seo title="Admin Users | Admin" path="/admin/users" noindex />
        <AdminLayout title="Admin Users">
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Restricted to super_admin</p>
              <p className="mt-1">Only super administrators can manage admin and editor accounts.</p>
            </div>
          </div>
        </AdminLayout>
      </>
    );
  }

  return (
    <>
      <Seo title="Admin Users | Admin" path="/admin/users" noindex />
      <AdminLayout title="Admin Users">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#252E30]/12 bg-white p-4 sm:p-5">
          <p className="text-sm text-[#526063]">
            Create and manage admin and editor accounts. Self-deactivation, self-demotion, and disabling the last active super admin are blocked.
          </p>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError('');
              setModalOpen(true);
            }}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Admin</span>
          </button>
        </div>

        {notice && (
          <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}
        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-[#252E30]/12 bg-white">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#526063]">Loading admin accounts…</div>
          ) : admins.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#526063]">No admin accounts found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Login</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252E30]/10">
                  {admins.map((a) => {
                    const isSelf = String(a.id) === String(currentAdmin?.id);
                    return (
                      <tr key={a.id} className="hover:bg-[#FAF7F3]/70">
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#252E30]">
                            {a.name}{' '}
                            {isSelf && (
                              <span className="ml-1 rounded-full bg-[#E6F0F2] px-2 py-0.5 text-[10px] font-semibold text-[#236B79]">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#526063]">{a.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={a.role}
                            disabled={isSelf}
                            onChange={(e) => patchAdmin(a, { role: e.target.value })}
                            aria-label={`Role for ${a.email}`}
                            className="min-h-8 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-2.5 text-xs font-medium text-[#252E30] disabled:opacity-60"
                          >
                            <option value="editor">Editor</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              a.isActive
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {a.isActive ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                            {a.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs tabular-nums text-[#526063]">
                          {formatDate(a.lastLoginAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => patchAdmin(a, { isActive: !a.isActive })}
                            className="inline-flex min-h-8 items-center rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-3 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {a.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {modalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create admin account"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
            onClick={() => setModalOpen(false)}
          >
            <form
              onSubmit={handleCreate}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[#252E30]/15 bg-white p-6"
            >
              <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
                <h2 className="font-display text-lg font-semibold text-[#252E30]">Add Admin Account</h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {formError && (
                <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                  {formError}
                </div>
              )}

              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Temporary Password (min 10 chars) *</label>
                  <input
                    required
                    type="password"
                    minLength={10}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Role *</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  >
                    <option value="editor">Editor</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-[#252E30]/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60"
                >
                  {saving ? 'Creating…' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
