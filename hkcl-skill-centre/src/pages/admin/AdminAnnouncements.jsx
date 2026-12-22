import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const COLOR_PRESETS = [
  { label: 'Deep Teal', bg: '#236B79', text: '#FAF7F3' },
  { label: 'Warm Amber', bg: '#F59E0B', text: '#252E30' },
  { label: 'Dark Slate', bg: '#252E30', text: '#FAF7F3' },
  { label: 'Soft Cream', bg: '#F4E9DF', text: '#252E30' },
  { label: 'Crimson', bg: '#9F1239', text: '#FAF7F3' },
];

const EMPTY_FORM = {
  text: '',
  textHinglish: '',
  ctaLabel: '',
  ctaLink: '',
  bgColor: '#236B79',
  textColor: '#FAF7F3',
  displayOrder: 0,
  isActive: true,
  expiresAt: '',
};

function toDateInputValue(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return '';
  }
}

function isExpired(iso) {
  if (!iso) return false;
  return new Date(iso).getTime() <= Date.now();
}

export default function AdminAnnouncements() {
  const { token, admin } = useAdminAuth();
  const canDelete = admin?.role === 'super_admin';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/announcements', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load announcements.');
      setItems(Array.isArray(res.announcements) ? res.announcements : []);
    } catch (err) {
      setError(err.message || 'Unable to load announcements.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: items.length });
    setFormError('');
    setConfirmDeleteId(null);
    setEditorOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      text: item.text || '',
      textHinglish: item.textHinglish || '',
      ctaLabel: item.ctaLabel || '',
      ctaLink: item.ctaLink || '',
      bgColor: item.bgColor || '#236B79',
      textColor: item.textColor || '#FAF7F3',
      displayOrder: item.displayOrder ?? 0,
      isActive: item.isActive !== false,
      expiresAt: toDateInputValue(item.expiresAt),
    });
    setFormError('');
    setConfirmDeleteId(null);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setFormError('');
    setConfirmDeleteId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!form.text.trim() || form.text.trim().length < 2) {
      setFormError('Announcement text must be at least 2 characters.');
      return;
    }

    setSaving(true);
    setFormError('');
    setNotice('');

    const payload = {
      text: form.text.trim(),
      textHinglish: form.textHinglish.trim(),
      ctaLabel: form.ctaLabel.trim(),
      ctaLink: form.ctaLink.trim(),
      bgColor: form.bgColor,
      textColor: form.textColor,
      displayOrder: Number(form.displayOrder) || 0,
      isActive: Boolean(form.isActive),
      expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59.999Z`).toISOString() : null,
    };

    try {
      const endpoint = editingId ? `/admin/announcements/${editingId}` : '/admin/announcements';
      const method = editingId ? 'PUT' : 'POST';
      const res = await apiRequest(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to save announcement.');
      closeEditor();
      setNotice(editingId ? 'Announcement updated successfully.' : 'Announcement created successfully.');
      loadAnnouncements();
    } catch (err) {
      setFormError(err.message || 'Unable to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/announcements/${item._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to update announcement.');
      setItems((prev) =>
        prev.map((row) => (row._id === res.announcement._id ? res.announcement : row))
      );
      setNotice('Announcement status updated.');
    } catch (err) {
      setError(err.message || 'Unable to update announcement.');
    }
  };

  const handleDelete = async (id) => {
    if (deleting) return;
    setDeleting(true);
    setFormError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/announcements/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete announcement.');
      setConfirmDeleteId(null);
      setEditorOpen(false);
      setNotice('Announcement deleted successfully.');
      loadAnnouncements();
    } catch (err) {
      setFormError(err.message || 'Unable to delete announcement.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Seo title="Announcements | Admin" path="/admin/announcements" noindex />
      <AdminLayout title="Announcements">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#252E30]/12 bg-white p-4 sm:p-5">
          <p className="text-sm text-[#526063]">
            Manage the top announcement strip shown on the public website.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Announcement</span>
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
            <div className="p-10 text-center text-sm text-[#526063]">Loading announcements…</div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#526063]">
              No announcements created yet. The public strip stays hidden when empty.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Text</th>
                    <th className="px-4 py-3">Expires</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252E30]/10">
                  {items.map((item) => {
                    const expired = isExpired(item.expiresAt);
                    return (
                      <tr key={item._id} className="hover:bg-[#FAF7F3]/70">
                        <td className="px-4 py-3 tabular-nums text-[#526063]">
                          {item.displayOrder ?? 0}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#252E30]">{item.text}</p>
                          {item.textHinglish && (
                            <p className="mt-0.5 text-xs text-[#526063]">{item.textHinglish}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs tabular-nums text-[#526063]">
                          {item.expiresAt ? toDateInputValue(item.expiresAt) : 'No expiry'}
                          {expired && (
                            <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                              Expired
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleActive(item)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              item.isActive
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.isActive ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                            {item.isActive ? 'Active' : 'Hidden'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2.5 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]"
                          >
                            <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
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

        {editorOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit announcement' : 'Add announcement'}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
            onClick={closeEditor}
          >
            <form
              onSubmit={handleSave}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6"
            >
              <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
                <h2 className="font-display text-lg font-semibold text-[#252E30]">
                  {editingId ? 'Edit Announcement' : 'Add Announcement'}
                </h2>
                <button type="button" onClick={closeEditor} aria-label="Close editor" className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF]">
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
                  <label className="block text-xs font-semibold text-[#252E30]">Announcement Text (English) *</label>
                  <input
                    required
                    value={form.text}
                    onChange={(e) => setForm((p) => ({ ...p, text: e.target.value }))}
                    placeholder="e.g. Admissions open for new HS-CIT & typing batches"
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Announcement Text (Hinglish)</label>
                  <input
                    value={form.textHinglish}
                    onChange={(e) => setForm((p) => ({ ...p, textHinglish: e.target.value }))}
                    placeholder="Optional Hinglish copy"
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">CTA Label</label>
                  <input
                    value={form.ctaLabel}
                    onChange={(e) => setForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                    placeholder="e.g. Enquire"
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">CTA Link</label>
                  <input
                    value={form.ctaLink}
                    onChange={(e) => setForm((p) => ({ ...p, ctaLink: e.target.value }))}
                    placeholder="/courses or leave empty for modal"
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Display Order</label>
                  <input
                    type="number"
                    min="0"
                    value={form.displayOrder}
                    onChange={(e) => setForm((p) => ({ ...p, displayOrder: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Expiry Date (optional)</label>
                  <input
                    type="date"
                    value={form.expiresAt}
                    onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Strip Color Presets</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, bgColor: preset.bg, textColor: preset.text }))}
                        style={{ backgroundColor: preset.bg, color: preset.text }}
                        className="rounded-full border border-[#252E30]/15 px-3 py-1 text-xs font-semibold transition-transform hover:scale-105"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Background Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(form.bgColor) ? form.bgColor : '#236B79'}
                      onChange={(e) => setForm((p) => ({ ...p, bgColor: e.target.value.toUpperCase() }))}
                      aria-label="Strip background color picker"
                      className="h-10 w-12 cursor-pointer rounded-lg border border-[#252E30]/20 bg-white p-0.5"
                    />
                    <input
                      value={form.bgColor}
                      onChange={(e) => setForm((p) => ({ ...p, bgColor: e.target.value }))}
                      placeholder="#236B79"
                      className="min-h-10 flex-1 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm font-mono uppercase"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Text Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(form.textColor) ? form.textColor : '#FAF7F3'}
                      onChange={(e) => setForm((p) => ({ ...p, textColor: e.target.value.toUpperCase() }))}
                      aria-label="Strip text color picker"
                      className="h-10 w-12 cursor-pointer rounded-lg border border-[#252E30]/20 bg-white p-0.5"
                    />
                    <input
                      value={form.textColor}
                      onChange={(e) => setForm((p) => ({ ...p, textColor: e.target.value }))}
                      placeholder="#FAF7F3"
                      className="min-h-10 flex-1 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm font-mono uppercase"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <div
                    style={{
                      backgroundColor: /^#[0-9a-fA-F]{6}$/.test(form.bgColor) ? form.bgColor : '#236B79',
                      color: /^#[0-9a-fA-F]{6}$/.test(form.textColor) ? form.textColor : '#FAF7F3',
                    }}
                    className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <span className="truncate">{form.text || 'Preview announcement text…'}</span>
                    <span className="shrink-0 rounded-full bg-[#F4E9DF] px-3 py-1 text-[11px] text-[#252E30]">
                      {form.ctaLabel || 'Enquire'}
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm text-[#252E30]">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    />
                    Active (visible on public website until expired)
                  </label>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-4">
                {editingId && canDelete ? (
                  confirmDeleteId === editingId ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-rose-800">Delete permanently?</span>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => handleDelete(editingId)}
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                      >
                        {deleting ? 'Deleting…' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-[#252E30]/15 px-3 py-1.5 text-xs font-semibold text-[#252E30]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(editingId)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  )
                ) : (
                  <span className="text-xs text-[#526063]">
                    {editingId && !canDelete ? 'Super admin required to delete' : ''}
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeEditor}
                    className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : 'Save Announcement'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
