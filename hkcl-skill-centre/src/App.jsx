import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import AmbientBackground from './components/AmbientBackground.jsx';
import WhatsAppButton from './components/WhatsAppButton.jsx';
import FloatingSocialBar from './components/FloatingSocialBar.jsx';
import FloatingEnquireButton from './components/FloatingEnquireButton.jsx';
import EnquiryModal from './components/EnquiryModal.jsx';
import AnnouncementStrip from './components/AnnouncementStrip.jsx';
import { EnquiryProvider } from './context/EnquiryContext.jsx';
import { AdminAuthProvider } from './context/AdminAuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Courses from './pages/Courses.jsx';
import CourseDetails from './pages/CourseDetails.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';
import Gallery from './pages/Gallery.jsx';
import TypingTest from './pages/TypingTest.jsx';
import RouteErrorBoundary from './components/RouteErrorBoundary.jsx';

const AdminLogin = lazy(() => import('./pages/admin/AdminLogin.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminEnquiries = lazy(() => import('./pages/admin/AdminEnquiries.jsx'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews.jsx'));
const AdminCourses = lazy(() => import('./pages/admin/AdminCourses.jsx'));
const AdminTyping = lazy(() => import('./pages/admin/AdminTyping.jsx'));
const AdminAnnouncements = lazy(() => import('./pages/admin/AdminAnnouncements.jsx'));
const AdminPages = lazy(() => import('./pages/admin/AdminPages.jsx'));
const AdminGallery = lazy(() => import('./pages/admin/AdminGallery.jsx'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers.jsx'));
const AdminAccount = lazy(() => import('./pages/admin/AdminAccount.jsx'));

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF7F3] text-sm font-medium text-[#252E30]">
      Loading admin portal…
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isTypingPage = location.pathname === '/typing-test';
  const isContactPage = location.pathname === '/contact';

  if (isAdminRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminAuthProvider>
          <ScrollToTop />
          <Suspense fallback={<AdminFallback />}>
            <Routes location={location}>
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <AdminDashboard />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/enquiries"
                element={
                  <ProtectedAdminRoute>
                    <AdminEnquiries />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/reviews"
                element={
                  <ProtectedAdminRoute>
                    <AdminReviews />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/courses"
                element={
                  <ProtectedAdminRoute>
                    <AdminCourses />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/typing"
                element={
                  <ProtectedAdminRoute>
                    <AdminTyping />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/gallery"
                element={
                  <ProtectedAdminRoute>
                    <AdminGallery />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/pages"
                element={
                  <ProtectedAdminRoute>
                    <AdminPages />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/announcements"
                element={
                  <ProtectedAdminRoute>
                    <AdminAnnouncements />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedAdminRoute>
                    <AdminSettings />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedAdminRoute>
                    <AdminUsers />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/account"
                element={
                  <ProtectedAdminRoute>
                    <AdminAccount />
                  </ProtectedAdminRoute>
                }
              />
              <Route path="/admin/*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AdminAuthProvider>
      </MotionConfig>
    );
  }

  return (
    // reducedMotion="user": Framer Motion animations switch off automatically
    // for visitors who have "reduce motion" enabled in their system settings.
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
      <EnquiryProvider>
        <AmbientBackground />
        <ScrollToTop />
        <EnquiryModal />
        {!isTypingPage && <WhatsAppButton />}
        {!isTypingPage && !isContactPage && <FloatingEnquireButton />}
        {!isTypingPage && <FloatingSocialBar />}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-900 focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <Navbar />
        {!isTypingPage && <AnnouncementStrip />}
        <main id="main" tabIndex={-1} className="outline-none">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Routes location={location}>
              {/* Core Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route
                path="/courses"
                element={
                  <RouteErrorBoundary>
                    <Courses />
                  </RouteErrorBoundary>
                }
              />
              <Route path="/courses/:slug" element={<CourseDetails />} />
              <Route path="/typing-test" element={<TypingTest />} />
              <Route path="/contact" element={<Contact />} />

              {/* 404 Catch-All */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </main>
        <Footer />
      </EnquiryProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
