import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2, Upload, X } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const GALLERY_CATEGORIES = [
  'Computer Lab',
  'Classroom Sessions',
  'Student Milestones',
];

const EMPTY_FORM = {
  title: '',
  caption: '',
  alt: '',
  category: 'Computer Lab',
  imageUrl: '',
  cloudinaryPublicId: '',
  displayOrder: 0,
  published: true,
};

export default function AdminGallery() {
  const { token, admin } = useAdminAuth();
  const canDelete = admin?.role === 'super_admin';

  const [items, setItems] = useState([]);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadGallery = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    const qs =
      categoryFilter !== 'All' ? `?category=${encodeURIComponent(categoryFilter)}` : '';
    try {
      const res = await apiRequest(`/admin/gallery${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load gallery items.');
      setItems(Array.isArray(res.items) ? res.items : []);
      if (typeof res.cloudinaryConfigured === 'boolean') {
        setCloudinaryConfigured(res.cloudinaryConfigured);
      }
    } catch (err) {
      setError(err.message || 'Unable to load gallery items.');
    } finally {
      setLoading(false);
    }
  }, [token, categoryFilter]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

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
      title: item.title || '',
      caption: item.caption || '',
      alt: item.alt || '',
      category: item.category || 'Computer Lab',
      imageUrl: item.imageUrl || '',
      cloudinaryPublicId: item.cloudinaryPublicId || '',
      displayOrder: item.displayOrder ?? 0,
      published: item.published !== false,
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

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image must be 5 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      setUploading(true);
      setFormError('');
      try {
        const res = await apiRequest('/admin/gallery/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ imageData: reader.result }),
        });
        if (!res?.success || !res.url) {
          throw new Error(res?.message || 'Image upload failed.');
        }
        setForm((p) => ({
          ...p,
          imageUrl: res.url,
          cloudinaryPublicId: res.publicId || '',
        }));
      } catch (err) {
        setFormError(err.message || 'Cloudinary upload failed.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || uploading) return;
    if (form.title.trim().length < 2) {
      setFormError('Title must be at least 2 characters.');
      return;
    }
    if (!form.imageUrl.trim()) {
      setFormError('Provide an image URL or upload an image via Cloudinary.');
      return;
    }

    setSaving(true);
    setFormError('');
    setNotice('');

    const payload = {
      title: form.title.trim(),
      caption: form.caption.trim(),
      alt: form.alt.trim() || form.title.trim(),
      category: form.category,
      imageUrl: form.imageUrl.trim(),
      cloudinaryPublicId: form.cloudinaryPublicId.trim(),
      displayOrder: Number(form.displayOrder) || 0,
      published: Boolean(form.published),
    };

    try {
      const endpoint = editingId ? `/admin/gallery/${editingId}` : '/admin/gallery';
      const method = editingId ? 'PUT' : 'POST';
      const res = await apiRequest(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to save gallery item.');
      closeEditor();
      setNotice(editingId ? 'Gallery photo updated.' : 'Gallery photo added.');
      loadGallery();
    } catch (err) {
      setFormError(err.message || 'Unable to save gallery item.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (item) => {
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/gallery/${item._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ published: !item.published }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to update status.');
      setItems((prev) => prev.map((row) => (row._id === res.item._id ? res.item : row)));
      setNotice('Gallery status updated.');
    } catch (err) {
      setError(err.message || 'Unable to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (deleting) return;
    setDeleting(true);
    setFormError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/gallery/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete photo.');
      setConfirmDeleteId(null);
      setEditorOpen(false);
      setNotice('Gallery photo deleted.');
      loadGallery();
    } catch (err) {
      setFormError(err.message || 'Unable to delete photo.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Seo title="Gallery CMS | Admin" path="/admin/gallery" noindex />
      <AdminLayout title="Gallery CMS">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#252E30]/12 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...GALLERY_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#236B79] text-[#FAF7F3]'
                    : 'bg-[#FAF7F3] text-[#252E30] hover:bg-[#F4E9DF]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Photo</span>
          </button>
        </div>

        {!cloudinaryConfigured && (
          <div role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Cloudinary upload env vars are not configured on the server. You can still add photos using direct <code>https://</code> image URLs.
          </div>
        )}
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

        <div className="rounded-2xl border border-[#252E30]/12 bg-white p-5">
          {loading ? (
            <div className="py-10 text-center text-sm text-[#526063]">Loading gallery photos…</div>
          ) : items.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#526063]">
              No database gallery photos yet. Public gallery shows the built-in static images until photos are added.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article key={item._id} className="overflow-hidden rounded-2xl border border-[#252E30]/12 bg-[#FAF7F3]">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4E9DF]">
                    <img
                      src={item.imageUrl}
                      alt={item.alt || item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#252E30]">{item.title}</h3>
                        <p className="text-xs text-[#526063]">{item.category}</p>
                      </div>
                      <span className="text-xs tabular-nums text-[#526063]">#{item.displayOrder ?? 0}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => togglePublished(item)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          item.published
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {item.published ? 'Published' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-white px-2.5 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]"
                      >
                        <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {editorOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit gallery photo' : 'Add gallery photo'}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
            onClick={closeEditor}
          >
            <form
              onSubmit={handleSave}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6"
            >
              <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
                <h2 className="font-display text-lg font-semibold text-[#252E30]">
                  {editingId ? 'Edit Photo' : 'Add Gallery Photo'}
                </h2>
                <button type="button" onClick={closeEditor} aria-label="Close modal" className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF]">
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
                  <label className="block text-xs font-semibold text-[#252E30]">Title *</label>
                  <input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Category *</label>
                    <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                      {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Display Order</label>
                    <input type="number" min="0" value={form.displayOrder} onChange={(e) => setForm((p) => ({ ...p, displayOrder: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Upload to Cloudinary</label>
                  <label className="mt-1 inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? 'Uploading…' : 'Choose Image File'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFileUpload} disabled={uploading} className="sr-only" />
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Image URL *</label>
                  <input required value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} placeholder="https://res.cloudinary.com/..." className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Alt Text</label>
                  <input value={form.alt} onChange={(e) => setForm((p) => ({ ...p, alt: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Caption</label>
                  <textarea rows={2} value={form.caption} onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
                <label className="inline-flex items-center gap-2 text-sm text-[#252E30]">
                  <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} />
                  Published on public gallery
                </label>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-4">
                {editingId && canDelete ? (
                  confirmDeleteId === editingId ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-rose-800">Delete permanently?</span>
                      <button type="button" disabled={deleting} onClick={() => handleDelete(editingId)} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
                        {deleting ? 'Deleting…' : 'Confirm'}
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border border-[#252E30]/15 px-3 py-1.5 text-xs font-semibold text-[#252E30]">Cancel</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setConfirmDeleteId(editingId)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  )
                ) : (
                  <span className="text-xs text-[#526063]">{editingId && !canDelete ? 'Super admin required to delete' : ''}</span>
                )}
                <div className="flex gap-2">
                  <button type="button" onClick={closeEditor} className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]">Cancel</button>
                  <button type="submit" disabled={saving || uploading} className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60">
                    {saving ? 'Saving…' : 'Save Photo'}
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
