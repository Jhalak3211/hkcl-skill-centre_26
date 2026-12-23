import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  Pencil,
  Pin,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';
import { courses as staticCourses } from '../../data/courses.js';

const MAX_FEATURED = 3;
const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
];

const EMPTY_FORM = {
  studentName: '',
  course: '',
  rating: 5,
  message: '',
  isApproved: true,
  isFeatured: false,
  displayOrder: 1,
};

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

export default function AdminReviews() {
  const { token } = useAdminAuth();

  const [reviews, setReviews] = useState([]);
  const [counts, setCounts] = useState({ total: 0, pending: 0, approved: 0, featured: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadReviews = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/reviews?filter=${filter}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load reviews.');
      setReviews(Array.isArray(res.reviews) ? res.reviews : []);
      if (res.counts) setCounts(res.counts);
    } catch (err) {
      setError(err.message || 'Unable to load reviews.');
    } finally {
      setLoading(false);
    }
  }, [token, filter]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const openAddModal = () => {
    setEditingReview(null);
    setForm({
      ...EMPTY_FORM,
      displayOrder: Math.min(3, (counts.featured || 0) + 1),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (review) => {
    setEditingReview(review);
    setForm({
      studentName: review.studentName || '',
      course: review.course || '',
      rating: review.rating || 5,
      message: review.message || '',
      isApproved: Boolean(review.isApproved),
      isFeatured: Boolean(review.isFeatured),
      displayOrder: review.displayOrder || 1,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.studentName.trim()) {
      setFormError('Student name is required.');
      return;
    }
    if (!form.message.trim()) {
      setFormError('Feedback message is required.');
      return;
    }

    setSaving(true);
    setFormError('');
    setError('');
    setNotice('');
    try {
      const payload = {
        studentName: form.studentName.trim(),
        course: form.course.trim(),
        rating: Number(form.rating),
        message: form.message.trim(),
        isApproved: Boolean(form.isApproved),
        isFeatured: Boolean(form.isApproved && form.isFeatured),
        displayOrder: Number(form.displayOrder) || 0,
      };

      const res = editingReview
        ? await apiRequest(`/admin/reviews/${editingReview._id}`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload),
          })
        : await apiRequest('/admin/reviews', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload),
          });

      if (!res?.success) throw new Error(res?.message || 'Unable to save review.');
      setModalOpen(false);
      setNotice(editingReview ? 'Review updated.' : 'Review added.');
      await loadReviews();
    } catch (err) {
      setFormError(err.message || 'Unable to save review.');
    } finally {
      setSaving(false);
    }
  };

  const patchReview = async (review, payload, successMsg) => {
    setBusyId(review._id);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/reviews/${review._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to update review.');
      if (successMsg) setNotice(successMsg);
      await loadReviews();
    } catch (err) {
      setError(err.message || 'Unable to update review.');
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete review.');
      setConfirmDeleteId(null);
      setNotice('Review deleted.');
      await loadReviews();
    } catch (err) {
      setError(err.message || 'Unable to delete review.');
    } finally {
      setBusyId('');
    }
  };

  const featuredCount = counts.featured || 0;
  const featuredFull = featuredCount >= MAX_FEATURED;

  return (
    <AdminLayout title="Reviews">
      <div className="space-y-5">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#252E30]/12 bg-white p-4 sm:p-5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#252E30]">
              Student Reviews &amp; Homepage Selection
            </h2>
            <p className="mt-1 text-xs text-[#526063]">
              Homepage Featured:{' '}
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                  featuredFull
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {featuredCount} / {MAX_FEATURED} selected
              </span>
              {counts.pending > 0 && (
                <span className="ml-2 inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-rose-800">
                  {counts.pending} pending
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Review</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const count =
              tab.id === 'all'
                ? counts.total
                : tab.id === 'pending'
                ? counts.pending
                : counts.approved;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex min-h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-[#236B79] text-[#FAF7F3]'
                    : 'border border-[#252E30]/12 bg-white text-[#252E30] hover:bg-[#F4E9DF]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    filter === tab.id ? 'bg-white/20 text-white' : 'bg-[#FAF7F3] text-[#526063]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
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

        {/* Reviews List */}
        {loading ? (
          <div className="rounded-2xl border border-[#252E30]/12 bg-white p-10 text-center text-sm text-[#526063]">
            Loading reviews…
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-[#252E30]/12 bg-white p-10 text-center text-sm text-[#526063]">
            No reviews found for this filter.
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => {
              const isBusy = busyId === review._id;
              const cannotPin = !review.isApproved || (!review.isFeatured && featuredFull);

              return (
                <article
                  key={review._id}
                  className={`rounded-2xl border bg-white p-4 sm:p-5 ${
                    review.isFeatured
                      ? 'border-[#236B79]/40 ring-1 ring-[#236B79]/15'
                      : 'border-[#252E30]/12'
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-semibold text-[#252E30]">
                          {review.studentName}
                        </h3>
                        {review.course && (
                          <span className="rounded-full bg-[#E6F0F2] px-2.5 py-0.5 text-[11px] font-medium text-[#236B79]">
                            {review.course}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            review.isApproved
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {review.isApproved ? 'Approved' : 'Pending'}
                        </span>
                        {review.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#236B79] px-2.5 py-0.5 text-[11px] font-medium text-white">
                            <Pin className="h-3 w-3" aria-hidden="true" />
                            <span>Homepage #{review.displayOrder || 1}</span>
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= review.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-[#252E30]/20'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-[#526063]">{formatDate(review.createdAt)}</span>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#252E30]">
                        {review.message}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          patchReview(
                            review,
                            { isApproved: !review.isApproved },
                            review.isApproved ? 'Review hidden from public.' : 'Review approved.'
                          )
                        }
                        className={`inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-50 ${
                          review.isApproved
                            ? 'border-[#252E30]/15 bg-[#FAF7F3] text-[#526063] hover:bg-[#F4E9DF]'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        {review.isApproved ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Approve</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || cannotPin}
                        title={
                          !review.isApproved
                            ? 'Approve this review before pinning to the homepage'
                            : !review.isFeatured && featuredFull
                            ? 'Only 3 reviews can be featured on the homepage. Unpin one first.'
                            : review.isFeatured
                            ? 'Remove from homepage'
                            : 'Pin to homepage'
                        }
                        onClick={() =>
                          patchReview(
                            review,
                            {
                              isFeatured: !review.isFeatured,
                              displayOrder: !review.isFeatured
                                ? Math.min(3, featuredCount + 1)
                                : review.displayOrder,
                            },
                            review.isFeatured
                              ? 'Unpinned from homepage.'
                              : 'Pinned to homepage.'
                          )
                        }
                        className={`inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${
                          review.isFeatured
                            ? 'border-[#236B79] bg-[#236B79] text-white hover:bg-[#252E30]'
                            : 'border-[#236B79]/35 bg-[#E6F0F2] text-[#236B79] hover:bg-[#CFE2E5]'
                        }`}
                      >
                        <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{review.isFeatured ? 'Pinned' : 'Show on Home'}</span>
                      </button>

                      {review.isFeatured && (
                        <label className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2 text-xs font-semibold text-[#252E30]">
                          <span className="text-[#526063]">Order:</span>
                          <select
                            aria-label="Homepage display order"
                            disabled={isBusy}
                            value={review.displayOrder || 1}
                            onChange={(e) =>
                              patchReview(
                                review,
                                { displayOrder: Number(e.target.value) },
                                `Display order set to #${e.target.value}.`
                              )
                            }
                            className="bg-transparent font-semibold text-[#236B79] focus:outline-none"
                          >
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                          </select>
                        </label>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openEditModal(review)}
                        aria-label={`Edit review by ${review.studentName}`}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-white px-2.5 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3] disabled:opacity-50"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === review._id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(review._id)}
                            className="min-h-8 rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-8 rounded-lg border border-[#252E30]/15 px-2 text-xs font-semibold"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(review._id)}
                          aria-label={`Delete review by ${review.studentName}`}
                          className="inline-flex min-h-8 items-center rounded-lg border border-rose-200 px-2 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Review Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingReview ? 'Edit review' : 'Add review'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#252E30]/10 pb-4">
              <h2 className="font-display text-lg font-semibold text-[#252E30]">
                {editingReview ? 'Edit Review' : 'Add Review'}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                aria-label="Close"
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Student Name *</label>
                  <input
                    required
                    maxLength={80}
                    value={form.studentName}
                    onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Course</label>
                  <select
                    value={form.course}
                    onChange={(e) => setForm((p) => ({ ...p, course: e.target.value }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  >
                    <option value="">None / General</option>
                    <option value="Typing Lab">Typing Lab (English / Hindi)</option>
                    {staticCourses.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Rating *</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Display Order (1–3)</label>
                  <select
                    value={form.displayOrder}
                    onChange={(e) => setForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))}
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#252E30]">Feedback Message *</label>
                  <span className="text-[11px] tabular-nums text-[#526063]">
                    {form.message.length} / 500
                  </span>
                </div>
                <textarea
                  required
                  rows={4}
                  maxLength={500}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#252E30]">
                  <input
                    type="checkbox"
                    checked={form.isApproved}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        isApproved: e.target.checked,
                        isFeatured: e.target.checked ? p.isFeatured : false,
                      }))
                    }
                    className="h-4 w-4 rounded border-[#252E30]/30 text-[#236B79]"
                  />
                  <span>Approved</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#252E30]">
                  <input
                    type="checkbox"
                    disabled={!form.isApproved}
                    checked={form.isFeatured}
                    onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                    className="h-4 w-4 rounded border-[#252E30]/30 text-[#236B79] disabled:opacity-40"
                  />
                  <span>Pin to Homepage (max 3)</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[#252E30]/10 pt-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-9 rounded-lg bg-[#236B79] px-5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60"
              >
                {saving ? 'Saving…' : editingReview ? 'Save Changes' : 'Add Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
