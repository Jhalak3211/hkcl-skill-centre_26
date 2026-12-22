import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const STATUS_STYLES = {
  new: 'bg-[#E6F0F2] text-[#236B79]',
  contacted: 'bg-[#F4E9DF] text-[#252E30]',
  enrolled: 'bg-emerald-50 text-emerald-800',
  closed: 'bg-slate-100 text-slate-600',
};

const BAR_COLORS = {
  new: 'bg-[#31869B]',
  contacted: 'bg-[#D1B8AB]',
  enrolled: 'bg-emerald-600',
  closed: 'bg-slate-400',
};

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function AdminDashboard() {
  const { token } = useAdminAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Failed to load statistics.');
      setStats(res.stats);
      setRecent(Array.isArray(res.recentEnquiries) ? res.recentEnquiries : []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const total = stats?.total || 0;
  const distribution = [
    { key: 'new', label: 'New', count: stats?.new || 0 },
    { key: 'contacted', label: 'Contacted', count: stats?.contacted || 0 },
    { key: 'enrolled', label: 'Enrolled', count: stats?.enrolled || 0 },
    { key: 'closed', label: 'Closed', count: stats?.closed || 0 },
  ];

  const primaryCards = [
    { label: 'Total Enquiries', value: stats?.total ?? 0, accent: true },
    { label: 'New', value: stats?.new ?? 0 },
    { label: 'Contacted', value: stats?.contacted ?? 0 },
    { label: 'Enrolled', value: stats?.enrolled ?? 0 },
    { label: 'Closed', value: stats?.closed ?? 0 },
    { label: 'Last 7 Days', value: stats?.last7Days ?? 0 },
    { label: 'Last 30 Days', value: stats?.last30Days ?? 0 },
  ];

  return (
    <>
      <Seo title="Admin Dashboard" path="/admin" noindex />
      <AdminLayout title="Dashboard">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#526063]">Overview of student enquiries and activity.</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadStats}
              disabled={loading}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#252E30]/18 bg-white px-3.5 text-xs font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>
            <Link
              to="/admin/enquiries"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#236B79] px-4 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]"
            >
              <span>Manage Enquiries</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        {loading && !stats ? (
          <div className="rounded-2xl border border-[#252E30]/12 bg-white p-10 text-center text-sm text-[#526063]">
            Loading dashboard statistics…
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {primaryCards.map((card) => (
                <div
                  key={card.label}
                  className={`rounded-2xl border p-4 sm:p-5 ${
                    card.accent
                      ? 'border-[#236B79]/30 bg-[#F4E9DF]/65'
                      : 'border-[#252E30]/12 bg-white'
                  }`}
                >
                  <p className="text-xs font-medium text-[#526063]">{card.label}</p>
                  <p
                    className={`mt-1.5 font-display text-2xl font-semibold tabular-nums sm:text-3xl ${
                      card.accent ? 'text-[#236B79]' : 'text-[#252E30]'
                    }`}
                  >
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Status Distribution */}
            <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[#252E30]">
                Enquiry Status Distribution
              </h2>
              {total === 0 ? (
                <p className="mt-3 text-sm text-[#526063]">
                  No enquiries recorded yet. Status distribution will appear once enquiries arrive.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {distribution.map((item) => {
                    const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                    return (
                      <div key={item.key}>
                        <div className="mb-1 flex items-center justify-between text-xs font-medium">
                          <span className="text-[#252E30]">{item.label}</span>
                          <span className="tabular-nums text-[#526063]">
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF7F3]">
                          <div
                            className={`h-full rounded-full ${BAR_COLORS[item.key]}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Recent Enquiries */}
            <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-base font-semibold text-[#252E30]">
                  Recent Enquiries
                </h2>
                <Link
                  to="/admin/enquiries"
                  className="text-xs font-semibold text-[#236B79] hover:underline"
                >
                  View all →
                </Link>
              </div>

              {recent.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#252E30]/15 bg-[#FAF7F3] px-4 py-8 text-center text-sm text-[#526063]">
                  No enquiries yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
                        <th className="py-2.5 pr-3">Name</th>
                        <th className="py-2.5 px-3">Phone</th>
                        <th className="py-2.5 px-3">Course</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 pl-3 text-right">Received</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252E30]/10">
                      {recent.map((enq) => (
                        <tr key={enq._id} className="hover:bg-[#FAF7F3]/70">
                          <td className="py-3 pr-3 font-medium text-[#252E30]">{enq.name}</td>
                          <td className="py-3 px-3 tabular-nums text-[#526063]">{enq.phone}</td>
                          <td className="py-3 px-3 text-[#252E30]">{enq.course}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                                STATUS_STYLES[enq.status] || STATUS_STYLES.new
                              }`}
                            >
                              {enq.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap py-3 pl-3 text-right text-xs text-[#526063]">
                            {formatDate(enq.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
