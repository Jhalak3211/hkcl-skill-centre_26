import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Search, Star, Trash2, X } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const CATEGORY_OPTIONS = [
  { value: 'hs-cit', label: 'HS-CIT' },
  { value: 'hcoc', label: 'HCOC' },
  { value: 'short', label: 'Other / Short' },
];

const EMPTY_FORM = {
  name: '',
  slug: '',
  subtitle: '',
  category: 'hcoc',
  displayGroup: 'other',
  displayOrder: 0,
  imageUrl: '',
  ctaLabel: '',
  duration: '',
  durationHint: '',
  durationMonths: '',
  fee: '',
  feeUnit: '',
  eligibility: '',
  audience: '',
  language: '',
  mode: '',
  certificate: '',
  summary: '',
  description: '',
  highlightsText: '',
  learningObjectivesText: '',
  syllabusText: '',
  outcomesText: '',
  notes: '',
  featured: false,
  published: true,
};

function toSlug(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminCourses() {
  const { token, admin } = useAdminAuth();
  const canDelete = admin?.role === 'super_admin';

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [publishedFilter, setPublishedFilter] = useState('all');
  const [featuredFilter, setFeaturedFilter] = useState('all');

  // Editor modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCourses = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (categoryFilter !== 'all') params.set('category', categoryFilter);
    if (publishedFilter !== 'all') params.set('published', publishedFilter);
    if (featuredFilter !== 'all') params.set('featured', featuredFilter);

    try {
      const qs = params.toString();
      const res = await apiRequest(`/admin/courses${qs ? `?${qs}` : ''}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load courses.');
      setCourses(Array.isArray(res.courses) ? res.courses : []);
    } catch (err) {
      setError(err.message || 'Unable to load courses.');
    } finally {
      setLoading(false);
    }
  }, [token, search, categoryFilter, publishedFilter, featuredFilter]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: courses.length });
    setIsDirty(false);
    setFormError('');
    setConfirmDeleteId(null);
    setEditorOpen(true);
  };

  const openEdit = (course) => {
    setEditingId(course._id);
    setForm({
      name: course.name || '',
      slug: course.slug || '',
      subtitle: course.subtitle || '',
      category: course.category || 'hcoc',
      displayGroup: course.displayGroup || 'other',
      displayOrder: course.displayOrder ?? 0,
      imageUrl: course.imageUrl || '',
      ctaLabel: course.ctaLabel || '',
      duration: course.duration || '',
      durationHint: course.durationHint || '',
      durationMonths: course.durationMonths ?? '',
      fee: course.fee ?? '',
      feeUnit: course.feeUnit || '',
      eligibility: course.eligibility || '',
      audience: course.audience || '',
      language: course.language || '',
      mode: course.mode || '',
      certificate: course.certificate || '',
      summary: course.summary || '',
      description: course.description || '',
      highlightsText: Array.isArray(course.highlights) ? course.highlights.join('\n') : '',
      learningObjectivesText: Array.isArray(course.learningObjectives)
        ? course.learningObjectives.join('\n')
        : '',
      syllabusText: Array.isArray(course.syllabus) ? course.syllabus.join('\n') : '',
      outcomesText: Array.isArray(course.outcomes) ? course.outcomes.join('\n') : '',
      notes: course.notes || '',
      featured: Boolean(course.featured),
      published: course.published !== false,
    });
    setIsDirty(false);
    setFormError('');
    setConfirmDeleteId(null);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    if (isDirty && !window.confirm('Discard unsaved course changes?')) {
      return;
    }
    setEditorOpen(false);
    setIsDirty(false);
    setFormError('');
    setConfirmDeleteId(null);
  };

  const updateField = (name, value) => {
    setIsDirty(true);
    setFormError('');
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'name' && !editingId && !prev.slug) {
        next.slug = toSlug(value);
      }
      return next;
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!form.name.trim() || form.name.trim().length < 2) {
      setFormError('Course name must be at least 2 characters.');
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim().toLowerCase())) {
      setFormError('Slug must contain lowercase letters, numbers, and hyphens only.');
      return;
    }

    setSaving(true);
    setFormError('');
    setNotice('');

    const splitLines = (val) =>
      String(val || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      subtitle: form.subtitle.trim(),
      category: form.category,
      displayGroup: form.displayGroup.trim() || 'other',
      displayOrder: Number(form.displayOrder) || 0,
      imageUrl: form.imageUrl.trim(),
      ctaLabel: form.ctaLabel.trim(),
      duration: form.duration.trim() || null,
      durationHint: form.durationHint.trim() || null,
      durationMonths: form.durationMonths === '' ? null : Number(form.durationMonths),
      fee: form.fee === '' ? null : Number(form.fee),
      feeUnit: form.feeUnit.trim() || null,
      eligibility: form.eligibility.trim() || null,
      audience: form.audience.trim() || null,
      language: form.language.trim() || null,
      mode: form.mode.trim() || null,
      certificate: form.certificate.trim() || null,
      summary: form.summary.trim(),
      description: form.description.trim(),
      highlights: splitLines(form.highlightsText),
      learningObjectives: splitLines(form.learningObjectivesText),
      syllabus: splitLines(form.syllabusText),
      outcomes: splitLines(form.outcomesText),
      notes: form.notes.trim() || null,
      featured: Boolean(form.featured),
      published: Boolean(form.published),
    };

    try {
      const endpoint = editingId ? `/admin/courses/${editingId}` : '/admin/courses';
      const method = editingId ? 'PUT' : 'POST';
      const res = await apiRequest(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to save course.');
      if (res.course?._id) {
        setCourses((prev) =>
          editingId
            ? prev.map((c) => (c._id === res.course._id ? res.course : c))
            : [...prev, res.course]
        );
      }
      setEditorOpen(false);
      setIsDirty(false);
      setNotice(editingId ? 'Course updated successfully.' : 'Course created successfully.');
      loadCourses();
    } catch (err) {
      setFormError(err.message || 'Unable to save course.');
    } finally {
      setSaving(false);
    }
  };

  const quickPatch = async (course, patch) => {
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/courses/${course._id}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(patch),
      });
      if (!res?.success) throw new Error(res?.message || 'Failed to update course.');
      setCourses((prev) => prev.map((c) => (c._id === res.course._id ? res.course : c)));
      setNotice('Course status updated.');
    } catch (err) {
      setError(err.message || 'Failed to update course.');
    }
  };

  const handleDelete = async (id) => {
    if (deleting) return;
    setDeleting(true);
    setFormError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/courses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete course.');
      setConfirmDeleteId(null);
      setEditorOpen(false);
      setIsDirty(false);
      setNotice('Course deleted successfully.');
      loadCourses();
    } catch (err) {
      setFormError(err.message || 'Unable to delete course.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Seo title="Courses | Admin" path="/admin/courses" noindex />
      <AdminLayout title="Courses">
        {/* Toolbar */}
        <div className="mb-5 rounded-2xl border border-[#252E30]/12 bg-white p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526063]" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search course name or slug…"
                aria-label="Search courses"
                className="min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] pl-9 pr-3 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="min-h-10 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm text-[#252E30] md:col-span-2"
            >
              <option value="all">All Categories</option>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>

            <select
              value={publishedFilter}
              onChange={(e) => setPublishedFilter(e.target.value)}
              aria-label="Filter by published status"
              className="min-h-10 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm text-[#252E30] md:col-span-2"
            >
              <option value="all">All Status</option>
              <option value="true">Published</option>
              <option value="false">Unpublished</option>
            </select>

            <select
              value={featuredFilter}
              onChange={(e) => setFeaturedFilter(e.target.value)}
              aria-label="Filter by featured status"
              className="min-h-10 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm text-[#252E30] md:col-span-2"
            >
              <option value="all">All Featured</option>
              <option value="true">Featured</option>
              <option value="false">Standard</option>
            </select>

            <button
              type="button"
              onClick={openCreate}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30] md:col-span-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Course</span>
            </button>
          </div>
          <p className="mt-3 text-xs tabular-nums text-[#526063]">
            Showing <strong className="text-[#252E30]">{courses.length}</strong> {courses.length === 1 ? 'course' : 'courses'}
          </p>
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

        {/* Courses Table */}
        <div className="rounded-2xl border border-[#252E30]/12 bg-white">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#526063]">Loading courses…</div>
          ) : courses.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#526063]">
              No courses found matching your filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Fee</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252E30]/10">
                  {courses.map((course) => (
                    <tr key={course._id} className="hover:bg-[#FAF7F3]/70">
                      <td className="px-4 py-3 tabular-nums text-[#526063]">
                        {course.displayOrder ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#252E30]">{course.name}</p>
                        <p className="text-xs text-[#526063]">/{course.slug}</p>
                      </td>
                      <td className="px-4 py-3 uppercase text-xs font-semibold text-[#526063]">
                        {course.category}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#252E30]">
                        {course.fee != null ? `₹${course.fee.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => quickPatch(course, { published: !course.published })}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              course.published
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {course.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                            {course.published ? 'Published' : 'Hidden'}
                          </button>
                          <button
                            type="button"
                            onClick={() => quickPatch(course, { featured: !course.featured })}
                            aria-label={course.featured ? 'Remove from featured' : 'Mark as featured'}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                              course.featured
                                ? 'bg-[#F4E9DF] text-[#236B79]'
                                : 'bg-[#FAF7F3] text-[#526063]'
                            }`}
                          >
                            <Star className={`h-3 w-3 ${course.featured ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(course)}
                          className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2.5 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]"
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Course Editor Modal */}
        {editorOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit course' : 'Add course'}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
            onClick={closeEditor}
          >
            <form
              onSubmit={handleSave}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6"
            >
              <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
                <h2 className="font-display text-lg font-semibold text-[#252E30]">
                  {editingId ? 'Edit Course' : 'Add New Course'}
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

              <div className="mt-5 space-y-6">
                {/* Basic Information */}
                <fieldset className="grid gap-4 sm:grid-cols-2">
                  <legend className="mb-3 w-full border-b border-[#252E30]/10 pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#236B79] sm:col-span-2">
                    Basic Information
                  </legend>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Course Title *</label>
                    <input required value={form.name} onChange={(e) => updateField('name', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Slug *</label>
                    <input required value={form.slug} onChange={(e) => updateField('slug', e.target.value)} placeholder="e.g. hs-cit" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Category *</label>
                    <select value={form.category} onChange={(e) => updateField('category', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm">
                      {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Display Group</label>
                    <input value={form.displayGroup} onChange={(e) => updateField('displayGroup', e.target.value)} placeholder="e.g. hscit, accounting, design, other" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Display Order</label>
                    <input type="number" min="0" value={form.displayOrder} onChange={(e) => updateField('displayOrder', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Duration</label>
                    <input value={form.duration} onChange={(e) => updateField('duration', e.target.value)} placeholder="e.g. 3 months" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Fee (INR)</label>
                    <input type="number" min="0" value={form.fee} onChange={(e) => updateField('fee', e.target.value)} placeholder="e.g. 4500" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm tabular-nums" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Fee Unit</label>
                    <input value={form.feeUnit} onChange={(e) => updateField('feeUnit', e.target.value)} placeholder="e.g. per course" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Card Thumbnail / Image URL (optional)</label>
                    <input value={form.imageUrl} onChange={(e) => updateField('imageUrl', e.target.value)} placeholder="https://... or /images/... (leave blank for default illustration)" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Card Button Text</label>
                    <input value={form.ctaLabel} onChange={(e) => updateField('ctaLabel', e.target.value)} placeholder="View Details" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Subtitle</label>
                    <input value={form.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Short Description (shown on course cards)</label>
                    <textarea rows={2} value={form.summary} onChange={(e) => updateField('summary', e.target.value)} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                  </div>
                </fieldset>

                {/* Course Details */}
                <fieldset className="grid gap-4 sm:grid-cols-2">
                  <legend className="mb-3 w-full border-b border-[#252E30]/10 pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#236B79] sm:col-span-2">
                    Course Details Page
                  </legend>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Eligibility</label>
                    <input value={form.eligibility} onChange={(e) => updateField('eligibility', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Certificate</label>
                    <input value={form.certificate} onChange={(e) => updateField('certificate', e.target.value)} placeholder="e.g. HKCL / HSBTE Certified" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Suitable For (Audience)</label>
                    <input value={form.audience} onChange={(e) => updateField('audience', e.target.value)} placeholder="e.g. Students, job seekers" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252E30]">Language</label>
                    <input value={form.language} onChange={(e) => updateField('language', e.target.value)} placeholder="e.g. English & Hindi" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Mode</label>
                    <input value={form.mode} onChange={(e) => updateField('mode', e.target.value)} placeholder="e.g. Offline practical lab sessions" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Full Description (Overview)</label>
                    <textarea rows={3} value={form.description} onChange={(e) => updateField('description', e.target.value)} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">What It Includes / Highlights (one per line)</label>
                    <textarea rows={3} value={form.highlightsText} onChange={(e) => updateField('highlightsText', e.target.value)} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Learning Objectives (one per line)</label>
                    <textarea rows={3} value={form.learningObjectivesText} onChange={(e) => updateField('learningObjectivesText', e.target.value)} placeholder="Optional — hidden when blank" className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Syllabus / Modules (one per line)</label>
                    <textarea rows={4} value={form.syllabusText} onChange={(e) => updateField('syllabusText', e.target.value)} placeholder="Optional — rendered as numbered modules when filled" className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Learning Outcomes (one per line)</label>
                    <textarea rows={3} value={form.outcomesText} onChange={(e) => updateField('outcomesText', e.target.value)} placeholder="Optional — hidden when blank" className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#252E30]">Additional Note (optional callout box)</label>
                    <textarea rows={2} value={form.notes} onChange={(e) => updateField('notes', e.target.value)} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                  </div>
                </fieldset>

                {/* Visibility */}
                <fieldset className="flex flex-wrap items-center gap-6 border-t border-[#252E30]/10 pt-4">
                  <legend className="sr-only">Visibility</legend>
                  <label className="inline-flex items-center gap-2 text-sm text-[#252E30]">
                    <input type="checkbox" checked={form.published} onChange={(e) => updateField('published', e.target.checked)} />
                    Published (visible on website)
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#252E30]">
                    <input type="checkbox" checked={form.featured} onChange={(e) => updateField('featured', e.target.checked)} />
                    Featured
                  </label>
                </fieldset>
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

                <div className="flex items-center gap-2">
                  <button type="button" onClick={closeEditor} className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]">Cancel</button>
                  <button type="submit" disabled={saving} className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60">
                    {saving ? 'Saving…' : 'Save Course'}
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
