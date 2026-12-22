import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eye, Search, Trash2, X } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const STATUS_OPTIONS = ['new', 'contacted', 'enrolled', 'closed'];
const STATUS_STYLES = {
  new: 'bg-[#E6F0F2] text-[#236B79]',
  contacted: 'bg-[#F4E9DF] text-[#252E30]',
  enrolled: 'bg-emerald-50 text-emerald-800',
  closed: 'bg-slate-100 text-slate-600',
};

function formatDate(iso) {
  if (!iso) return '—';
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

/**
 * Escapes a single CSV field and neutralizes spreadsheet formula injection (=, +, -, @).
 */
export function escapeCsvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replaceAll('"', '""')}"`;
}

export function buildEnquiriesCsv(rows) {
  const headers = [
    'Enquiry ID',
    'Name',
    'Phone',
    'Email',
    'Course',
    'Status',
    'Message',
    'Internal Notes',
    'Source',
    'Landing Page',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign',
    'Created At',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.enquiryId,
        r.name,
        r.phone,
        r.email,
        r.course,
        r.status,
        r.message,
        r.notes || '',
        r.source,
        r.landingPage,
        r.utmSource,
        r.utmMedium,
        r.utmCampaign,
        r.createdAt,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}

export default function AdminEnquiries() {
  const { token, admin } = useAdminAuth();
  const canDelete = admin?.role === 'super_admin';

  const [enquiries, setEnquiries] = useState([]);
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [exporting, setExporting] = useState(false);

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  // Debounce search input cleanly (350ms)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = searchInput.trim();
      setSearch((prev) => {
        if (prev !== next) setPage(1);
        return next;
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Detail modal state
  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEnquiries = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({
      page: String(page),
      limit: '25',
    });
    if (search) params.set('search', search);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (courseFilter !== 'all') params.set('course', courseFilter);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);

    try {
      const res = await apiRequest(`/admin/enquiries?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Failed to load enquiries.');
      const rows = Array.isArray(res.enquiries)
        ? res.enquiries
        : Array.isArray(res.data)
          ? res.data
          : [];
      setEnquiries(rows);
      setCourses(Array.isArray(res.courses) ? res.courses : []);
      setPagination(res.pagination || { page: 1, limit: 25, total: rows.length, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [token, page, search, statusFilter, courseFilter, fromDate, toDate]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatusFilter('all');
    setCourseFilter('all');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const openDetails = (enq) => {
    setSelected(enq);
    setEditStatus(enq.status || 'new');
    setEditNotes(enq.notes || '');
    setModalError('');
    setConfirmDeleteId(null);
  };

  const handleSaveDetails = async () => {
    if (!selected || saving) return;
    setSaving(true);
    setModalError('');
    setNotice('');

    try {
      const res = await apiRequest(`/admin/enquiries/${selected._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: editStatus, notes: editNotes }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to update enquiry.');
      setSelected(res.enquiry);
      setEnquiries((prev) => prev.map((item) => (item._id === res.enquiry._id ? res.enquiry : item)));
      setNotice('Enquiry updated successfully.');
    } catch (err) {
      setModalError(err.message || 'Unable to update enquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (deleting) return;
    setDeleting(true);
    setModalError('');
    setNotice('');

    try {
      const res = await apiRequest(`/admin/enquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to delete enquiry.');
      setConfirmDeleteId(null);
      setSelected(null);
      setNotice('Enquiry deleted successfully.');
      loadEnquiries();
    } catch (err) {
      setModalError(err.message || 'Unable to delete enquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    if (exporting || pagination.total === 0) return;
    setExporting(true);
    setError('');
    try {
      const params = new URLSearchParams({ export: 'true' });
      if (search) params.set('search', search);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (courseFilter !== 'all') params.set('course', courseFilter);
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);

      const res = await apiRequest(`/admin/enquiries?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to export enquiries.');
      const rows = Array.isArray(res.enquiries) ? res.enquiries : [];
      if (rows.length === 0) return;

      const csv = buildEnquiriesCsv(rows);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hkcl-enquiries-export-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Unable to export enquiries.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <Seo title="Enquiries | Admin" path="/admin/enquiries" noindex />
      <AdminLayout title="Enquiries">
        {/* Toolbar */}
        <div className="mb-5 rounded-2xl border border-[#252E30]/12 bg-white p-4 sm:p-5">
          <form onSubmit={handleSearchSubmit} className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526063]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, phone, email…"
                aria-label="Search enquiries"
                className="min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] pl-9 pr-3 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="min-h-10 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none md:col-span-2"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>

            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by course"
              className="min-h-10 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none md:col-span-3"
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 md:col-span-3">
              <button
                type="submit"
                className="min-h-10 flex-1 rounded-lg bg-[#236B79] px-4 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={exporting || pagination.total === 0}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#252E30]/18 bg-[#FAF7F3] px-3 text-xs font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{exporting ? 'Exporting…' : 'CSV'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:col-span-12">
              <label className="text-xs text-[#526063]">From:</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
                className="min-h-9 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-2.5 text-xs text-[#252E30]"
              />
              <label className="text-xs text-[#526063]">To:</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
                className="min-h-9 rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-2.5 text-xs text-[#252E30]"
              />
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto text-xs font-semibold text-[#236B79] hover:underline"
              >
                Clear filters
              </button>
            </div>
          </form>
        </div>

        {notice && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        {/* Enquiries Table */}
        <div className="rounded-2xl border border-[#252E30]/12 bg-white">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#526063]">Loading enquiries…</div>
          ) : enquiries.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#526063]">
              No enquiries match your current filters.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Received</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#252E30]/10">
                    {enquiries.map((enq) => (
                      <tr key={enq._id} className="hover:bg-[#FAF7F3]/70">
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#252E30]">{enq.name}</p>
                          <p className="text-xs text-[#526063]">{enq.email || enq.enquiryId}</p>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-[#252E30]">{enq.phone}</td>
                        <td className="px-4 py-3 text-[#252E30]">{enq.course}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                              STATUS_STYLES[enq.status] || STATUS_STYLES.new
                            }`}
                          >
                            {enq.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-[#526063]">
                          {formatDate(enq.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openDetails(enq)}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-2.5 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 px-4 py-3 text-xs text-[#526063]">
                <span>
                  Page <strong className="text-[#252E30]">{pagination.page}</strong> of{' '}
                  <strong className="text-[#252E30]">{pagination.totalPages}</strong> (
                  {pagination.total} total)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-white px-2.5 font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#252E30]/15 bg-white px-2.5 font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Details Modal */}
        {selected && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Enquiry details"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#252E30]/60 p-4"
            onClick={() => setSelected(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#252E30]/15 bg-white p-6"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#252E30]/10 pb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#252E30]">
                    {selected.name}
                  </h2>
                  <p className="text-xs text-[#526063]">{selected.enquiryId}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close details"
                  className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {modalError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
                >
                  {modalError}
                </div>
              )}

              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#526063]">Phone</dt>
                  <dd className="font-medium tabular-nums text-[#252E30]">{selected.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#526063]">Email</dt>
                  <dd className="font-medium text-[#252E30]">{selected.email || 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#526063]">Course</dt>
                  <dd className="font-medium text-[#252E30]">{selected.course}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#526063]">Received</dt>
                  <dd className="text-[#252E30]">{formatDate(selected.createdAt)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#526063]">Message</dt>
                  <dd className="mt-1 rounded-xl bg-[#FAF7F3] p-3 text-[#252E30]">
                    {selected.message || 'No message provided.'}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 space-y-4 border-t border-[#252E30]/10 pt-5">
                <div>
                  <label htmlFor="edit-status" className="block text-xs font-semibold text-[#252E30]">
                    Status
                  </label>
                  <select
                    id="edit-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm capitalize text-[#252E30]"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s} className="capitalize">
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-notes" className="block text-xs font-semibold text-[#252E30]">
                    Internal Follow-Up Notes (Private)
                  </label>
                  <textarea
                    id="edit-notes"
                    rows={3}
                    maxLength={2000}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Add private follow-up remarks…"
                    className="mt-1.5 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-4">
                {canDelete ? (
                  confirmDeleteId === selected._id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-rose-800">Delete permanently?</span>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => handleDelete(selected._id)}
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
                      onClick={() => setConfirmDeleteId(selected._id)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  )
                ) : (
                  <span className="text-xs text-[#526063]">Super admin required to delete</span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="min-h-9 rounded-lg border border-[#252E30]/18 px-4 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveDetails}
                    className="min-h-9 rounded-lg bg-[#236B79] px-4 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
