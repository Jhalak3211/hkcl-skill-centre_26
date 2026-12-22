import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Search, Trash2, X } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import AdminTypingPassesTab from '../../components/admin/AdminTypingPassesTab.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const EMPTY_PASSAGE = {
  title: '',
  language: 'en',
  category: 'General',
  difficulty: 'medium',
  content: '',
  sortOrder: 0,
  isPublished: true,
};

const EMPTY_FONT = {
  name: '',
  cssFamily: '',
  language: 'en',
  sourceUrl: '',
  isDefault: false,
  isActive: true,
};

function countWords(text = '') {
  const trimmed = String(text).trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export default function AdminTyping() {
  const { token, admin } = useAdminAuth();
  const canDelete = admin?.role === 'super_admin';

  const [tab, setTab] = useState('passages');
  const [passages, setPassages] = useState([]);
  const [fonts, setFonts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Passage filters
  const [langFilter, setLangFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Modals
  const [passageModalOpen, setPassageModalOpen] = useState(false);
  const [editingPassageId, setEditingPassageId] = useState(null);
  const [passageForm, setPassageForm] = useState(EMPTY_PASSAGE);

  const [fontModalOpen, setFontModalOpen] = useState(false);
  const [editingFontId, setEditingFontId] = useState(null);
  const [fontForm, setFontForm] = useState(EMPTY_FONT);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [pRes, fRes] = await Promise.all([
        apiRequest('/admin/typing/passages', { headers: { Authorization: `Bearer ${token}` } }),
        apiRequest('/admin/typing/fonts', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (pRes?.success) setPassages(Array.isArray(pRes.passages) ? pRes.passages : []);
      if (fRes?.success) setFonts(Array.isArray(fRes.fonts) ? fRes.fonts : []);
    } catch (err) {
      setError(err.message || 'Unable to load typing content.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredPassages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return passages.filter((p) => {
      if (langFilter !== 'all' && p.language !== langFilter) return false;
      if (q && !`${p.title} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [passages, langFilter, search]);

  const liveWordCount = useMemo(() => countWords(passageForm.content), [passageForm.content]);

  const savePassage = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (passageForm.title.trim().length < 2) {
      setFormError('Title must be at least 2 characters.');
      return;
    }
    if (passageForm.content.trim().length < 10) {
      setFormError('Passage text must be at least 10 characters.');
      return;
    }
    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      const endpoint = editingPassageId
        ? `/admin/typing/passages/${editingPassageId}`
        : '/admin/typing/passages';
      const method = editingPassageId ? 'PUT' : 'POST';
      const res = await apiRequest(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: passageForm.title.trim(),
          language: passageForm.language,
          category: passageForm.category.trim() || 'General',
          difficulty: passageForm.difficulty,
          content: passageForm.content.trim(),
          sortOrder: Number(passageForm.sortOrder) || 0,
          isPublished: Boolean(passageForm.isPublished),
        }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to save passage.');
      setPassageModalOpen(false);
      setNotice(editingPassageId ? 'Passage updated.' : 'Passage created.');
      loadAll();
    } catch (err) {
      setFormError(err.message || 'Unable to save passage.');
    } finally {
      setSaving(false);
    }
  };

  const deletePassage = async (id) => {
    if (deleting) return;
    setDeleting(true);
    setFormError('');
    try {
      const res = await apiRequest(`/admin/typing/passages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete passage.');
      setConfirmDeleteId(null);
      setPassageModalOpen(false);
      setNotice('Passage deleted.');
      loadAll();
    } catch (err) {
      setFormError(err.message || 'Unable to delete passage.');
    } finally {
      setDeleting(false);
    }
  };

  const saveFont = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (fontForm.name.trim().length < 2 || !fontForm.cssFamily.trim()) {
      setFormError('Display name and CSS font-family are required.');
      return;
    }
    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      const endpoint = editingFontId ? `/admin/typing/fonts/${editingFontId}` : '/admin/typing/fonts';
      const method = editingFontId ? 'PUT' : 'POST';
      const res = await apiRequest(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: fontForm.name.trim(),
          cssFamily: fontForm.cssFamily.trim(),
          language: fontForm.language,
          sourceUrl: fontForm.sourceUrl.trim(),
          isDefault: Boolean(fontForm.isDefault),
          isActive: Boolean(fontForm.isActive),
        }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to save font.');
      setFontModalOpen(false);
      setNotice(editingFontId ? 'Font updated.' : 'Font added.');
      loadAll();
    } catch (err) {
      setFormError(err.message || 'Unable to save font.');
    } finally {
      setSaving(false);
    }
  };

  const deleteFont = async (id) => {
    if (deleting) return;
    setDeleting(true);
    setFormError('');
    try {
      const res = await apiRequest(`/admin/typing/fonts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete font.');
      setConfirmDeleteId(null);
      setFontModalOpen(false);
      setNotice('Font deleted.');
      loadAll();
    } catch (err) {
      setFormError(err.message || 'Unable to delete font.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Seo title="Typing Lab CMS | Admin" path="/admin/typing" noindex />
      <AdminLayout title="Typing Lab">
        {/* Tabs */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#252E30]/12 bg-white p-3">
          <div className="flex items-center gap-2">
            {[
              { id: 'passages', label: `Passages (${passages.length})` },
              { id: 'fonts', label: `Fonts (${fonts.length})` },
              { id: 'passes', label: 'Student Accounts' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-9 rounded-xl px-4 text-sm font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-[#236B79] text-[#FAF7F3]'
                    : 'text-[#252E30]/80 hover:bg-[#F4E9DF]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'passages' ? (
            <button
              type="button"
              onClick={() => {
                setEditingPassageId(null);
                setPassageForm({ ...EMPTY_PASSAGE, sortOrder: passages.length });
                setFormError('');
                setConfirmDeleteId(null);
                setPassageModalOpen(true);
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Passage</span>
            </button>
          ) : tab === 'fonts' ? (
            <button
              type="button"
              onClick={() => {
                setEditingFontId(null);
                setFontForm(EMPTY_FONT);
                setFormError('');
                setConfirmDeleteId(null);
                setFontModalOpen(true);
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Font</span>
            </button>
          ) : null}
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

        {tab === 'passes' ? (
          <AdminTypingPassesTab />
        ) : tab === 'passages' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#252E30]/12 bg-white p-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526063]" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title or category…"
                  className="min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] pl-9 pr-3 text-sm"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'en', label: 'English' },
                  { id: 'hi', label: 'Hindi' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLangFilter(f.id)}
                    className={`min-h-9 rounded-full px-3.5 text-xs font-semibold ${
                      langFilter === f.id
                        ? 'bg-[#236B79] text-[#FAF7F3]'
                        : 'bg-[#FAF7F3] text-[#252E30] hover:bg-[#F4E9DF]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#252E30]/12 bg-white">
              {loading ? (
                <div className="p-10 text-center text-sm text-[#526063]">Loading passages…</div>
              ) : filteredPassages.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#526063]">
                  No typing passages found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
                        <th className="px-4 py-3">Title</th>
                        <th className="px-4 py-3">Language</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Difficulty</th>
                        <th className="px-4 py-3">Words</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252E30]/10">
                      {filteredPassages.map((p) => (
                        <tr key={p._id} className="hover:bg-[#FAF7F3]/70">
                          <td className="px-4 py-3 font-medium text-[#252E30]">{p.title}</td>
                          <td className="px-4 py-3 uppercase text-xs font-semibold text-[#526063]">{p.language === 'hi' ? 'Hindi' : 'English'}</td>
                          <td className="px-4 py-3 text-xs text-[#526063]">{p.category}</td>
                          <td className="px-4 py-3 capitalize text-xs text-[#252E30]">{p.difficulty}</td>
                          <td className="px-4 py-3 tabular-nums text-xs text-[#526063]">{p.wordCount ?? countWords(p.content)}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${p.isPublished ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                              {p.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                              {p.isPublished ? 'Published' : 'Hidden'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPassageId(p._id);
                                setPassageForm({
                                  title: p.title || '',
                                  language: p.language || 'en',
                                  category: p.category || 'General',
                                  difficulty: p.difficulty || 'medium',
                                  content: p.content || '',
                                  sortOrder: p.sortOrder ?? 0,
                                  isPublished: p.isPublished !== false,
                                });
                                setFormError('');
                                setConfirmDeleteId(null);
                                setPassageModalOpen(true);
                              }}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2.5 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]"
                            >
                              <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {loading ? (
              <div className="rounded-2xl border border-[#252E30]/12 bg-white p-10 text-center text-sm text-[#526063] md:col-span-2">
                Loading fonts…
              </div>
            ) : fonts.length === 0 ? (
              <div className="rounded-2xl border border-[#252E30]/12 bg-white p-10 text-center text-sm text-[#526063] md:col-span-2">
                No typing fonts configured yet.
              </div>
            ) : (
              fonts.map((f) => (
                <article key={f._id} className="rounded-2xl border border-[#252E30]/12 bg-white p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[#252E30]">
                        {f.name}{' '}
                        {f.isDefault && (
                          <span className="ml-1 rounded-full bg-[#E6F0F2] px-2 py-0.5 text-[10px] font-semibold text-[#236B79]">
                            Default
                          </span>
                        )}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#526063]">
                        {f.language === 'both' ? 'English & Hindi' : f.language === 'hi' ? 'Hindi' : 'English'} ·{' '}
                        {f.isActive ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFontId(f._id);
                        setFontForm({
                          name: f.name || '',
                          cssFamily: f.cssFamily || '',
                          language: f.language || 'en',
                          sourceUrl: f.sourceUrl || '',
                          isDefault: Boolean(f.isDefault),
                          isActive: f.isActive !== false,
                        });
                        setFormError('');
                        setConfirmDeleteId(null);
                        setFontModalOpen(true);
                      }}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2.5 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]"
                    >
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                  </div>
                  <div
                    style={{ fontFamily: f.cssFamily }}
                    className="mt-3 rounded-xl border border-[#252E30]/10 bg-[#FAF7F3] px-3.5 py-2.5 text-sm text-[#252E30]"
                  >
                    {f.language === 'hi'
                      ? 'यह टाइपिंग अभ्यास के लिए एक नमूना वाक्य है।'
                      : 'The quick brown fox jumps over the lazy dog 12345.'}
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Passage Modal */}
        {passageModalOpen && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4" onClick={() => setPassageModalOpen(false)}>
            <form onSubmit={savePassage} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
                <h2 className="font-display text-lg font-semibold text-[#252E30]">{editingPassageId ? 'Edit Passage' : 'Add Typing Passage'}</h2>
                <button type="button" onClick={() => setPassageModalOpen(false)} aria-label="Close" className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF]"><X className="h-4 w-4" /></button>
              </div>
              {formError && <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">{formError}</div>}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Title *</label>
                  <input required value={passageForm.title} onChange={(e) => setPassageForm((p) => ({ ...p, title: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Language *</label>
                  <select value={passageForm.language} onChange={(e) => setPassageForm((p) => ({ ...p, language: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Category</label>
                  <input value={passageForm.category} onChange={(e) => setPassageForm((p) => ({ ...p, category: e.target.value }))} placeholder="General, HSSC, SSC…" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Difficulty</label>
                  <select value={passageForm.difficulty} onChange={(e) => setPassageForm((p) => ({ ...p, difficulty: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Sort Order</label>
                  <input type="number" min="0" value={passageForm.sortOrder} onChange={(e) => setPassageForm((p) => ({ ...p, sortOrder: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums" />
                </div>
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#252E30]">Passage Text *</label>
                    <span className="text-xs tabular-nums text-[#526063]">{liveWordCount} words</span>
                  </div>
                  <textarea rows={6} required value={passageForm.content} onChange={(e) => setPassageForm((p) => ({ ...p, content: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
                <label className="inline-flex items-center gap-2 text-sm text-[#252E30] sm:col-span-2">
                  <input type="checkbox" checked={passageForm.isPublished} onChange={(e) => setPassageForm((p) => ({ ...p, isPublished: e.target.checked }))} />
                  Published on Typing Test
                </label>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-4">
                {editingPassageId && canDelete ? (
                  confirmDeleteId === editingPassageId ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-rose-800">Delete?</span>
                      <button type="button" disabled={deleting} onClick={() => deletePassage(editingPassageId)} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white">Confirm</button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border px-3 py-1.5 text-xs">Cancel</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setConfirmDeleteId(editingPassageId)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                  )
                ) : <span />}
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPassageModalOpen(false)} className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold">Cancel</button>
                  <button type="submit" disabled={saving} className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] disabled:opacity-60">{saving ? 'Saving…' : 'Save Passage'}</button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Font Modal */}
        {fontModalOpen && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4" onClick={() => setFontModalOpen(false)}>
            <form onSubmit={saveFont} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
                <h2 className="font-display text-lg font-semibold text-[#252E30]">{editingFontId ? 'Edit Font' : 'Add Typing Font'}</h2>
                <button type="button" onClick={() => setFontModalOpen(false)} aria-label="Close" className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF]"><X className="h-4 w-4" /></button>
              </div>
              {formError && <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">{formError}</div>}
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Display Name *</label>
                  <input required value={fontForm.name} onChange={(e) => setFontForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. JetBrains Mono" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">CSS font-family *</label>
                  <input required value={fontForm.cssFamily} onChange={(e) => setFontForm((p) => ({ ...p, cssFamily: e.target.value }))} placeholder="'JetBrains Mono', monospace" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Language *</label>
                  <select value={fontForm.language} onChange={(e) => setFontForm((p) => ({ ...p, language: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="both">Both</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Font CSS / File URL (optional)</label>
                  <input value={fontForm.sourceUrl} onChange={(e) => setFontForm((p) => ({ ...p, sourceUrl: e.target.value }))} placeholder="https://fonts.googleapis.com/... or .woff2/.ttf URL" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="flex items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={fontForm.isDefault} onChange={(e) => setFontForm((p) => ({ ...p, isDefault: e.target.checked }))} />Default</label>
                  <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={fontForm.isActive} onChange={(e) => setFontForm((p) => ({ ...p, isActive: e.target.checked }))} />Active</label>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-4">
                {editingFontId && canDelete ? (
                  confirmDeleteId === editingFontId ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-rose-800">Delete?</span>
                      <button type="button" disabled={deleting} onClick={() => deleteFont(editingFontId)} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white">Confirm</button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border px-3 py-1.5 text-xs">Cancel</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setConfirmDeleteId(editingFontId)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                  )
                ) : <span />}
                <div className="flex gap-2">
                  <button type="button" onClick={() => setFontModalOpen(false)} className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold">Cancel</button>
                  <button type="submit" disabled={saving} className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] disabled:opacity-60">{saving ? 'Saving…' : 'Save Font'}</button>
                </div>
              </div>
            </form>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
