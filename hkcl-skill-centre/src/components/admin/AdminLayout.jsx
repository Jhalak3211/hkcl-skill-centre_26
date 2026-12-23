import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Globe,
  Image as ImageIcon,
  Keyboard,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const baseNavItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare, end: false },
  { to: '/admin/reviews', label: 'Reviews', icon: Star, end: false },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen, end: false },
  { to: '/admin/typing', label: 'Typing Lab', icon: Keyboard, end: false },
  { to: '/admin/gallery', label: 'Gallery', icon: ImageIcon, end: false },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone, end: false },
  { to: '/admin/pages', label: 'Pages', icon: FileText, end: false },
  { to: '/admin/settings', label: 'Site Settings', icon: Globe, end: false },
  { to: '/admin/account', label: 'Account', icon: Settings, end: false },
];

export default function AdminLayout({ title = 'Dashboard', children }) {
  const { admin, token, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingReviewsCount, setPendingReviewsCount] = useState(0);

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    apiRequest('/admin/reviews?filter=pending', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!cancelled && res?.counts) {
          setPendingReviewsCount(Number(res.counts.pending) || 0);
        }
      })
      .catch(() => {
        // Non-blocking badge fetch
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const navItems =
    admin?.role === 'super_admin'
      ? [
          ...baseNavItems.slice(0, -1),
          { to: '/admin/users', label: 'Admin Users', icon: Users, end: false },
          baseNavItems[baseNavItems.length - 1],
        ]
      : baseNavItems;

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#236B79] text-[#FAF7F3]'
        : 'text-[#252E30]/80 hover:bg-[#F4E9DF] hover:text-[#252E30]'
    }`;

  return (
    <div className="flex min-h-screen bg-[#FAF7F3] text-[#252E30]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[#252E30]/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#252E30]/12 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#252E30]/10 px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#236B79] text-[#FAF7F3]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-[#252E30]">
                HKCL Admin
              </p>
              <p className="truncate text-[11px] text-[#526063]">Skill Centre Portal</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#526063] hover:bg-[#F4E9DF] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {item.to === '/admin/reviews' && pendingReviewsCount > 0 && (
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#252E30]">
                    {pendingReviewsCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#252E30]/10 p-4">
          <div className="mb-3 min-w-0">
            <p className="truncate text-sm font-semibold text-[#252E30]">
              {admin?.name || 'Admin'}
            </p>
            <p className="truncate text-xs text-[#526063]">{admin?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-[#F4E9DF] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#252E30]">
              {(admin?.role || 'admin').replace('_', ' ')}
            </span>
          </div>
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#252E30]/15 bg-white px-3 text-xs font-semibold text-[#236B79] transition-colors hover:bg-[#E6F0F2]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#252E30]/18 bg-[#FAF7F3] px-3 text-xs font-semibold text-[#252E30] transition-colors hover:bg-[#F4E9DF]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#252E30]/12 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-[#252E30]/15 p-2 text-[#252E30] hover:bg-[#F4E9DF] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <h1 className="font-display text-lg font-semibold text-[#252E30] sm:text-xl">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#526063] sm:inline">
              {admin?.name || 'Admin'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#252E30]/15 bg-[#FAF7F3] px-3 text-xs font-semibold text-[#252E30] hover:bg-[#F4E9DF]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
