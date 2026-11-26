import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import ProductEnquiryModal from './components/ProductEnquiryModal';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Brands from './pages/Brands';
import ProjectsGallery from './pages/ProjectsGallery';
import Contact from './pages/Contact';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center py-20 px-4 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-brand-light text-brand-blue flex items-center justify-center font-extrabold text-2xl font-heading">
        404
      </div>
      <h1 className="font-heading font-extrabold text-3xl text-brand-navy">Page Not Found</h1>
      <p className="text-sm text-brand-slate max-w-md">
        The water system or page you are looking for does not exist or has been relocated.
      </p>
      <Link
        to="/"
        className="px-6 py-3 rounded-full bg-brand-navy hover:bg-brand-blue text-white text-xs font-semibold transition-all shadow-brand"
      >
        Return to Home Page
      </Link>
    </div>
  );
}

export default function App() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-brand-dark selection:bg-brand-orange selection:text-white">
        <ScrollToTop />

        {!isAdminRoute && (
          <Navbar onOpenQuoteModal={() => setIsQuoteModalOpen(true)} />
        )}

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:slug" element={<ProductDetail />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/projects" element={<ProjectsGallery />} />
            <Route path="/contact" element={<Contact />} />

            {/* Admin routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />

            {/* 404 Catch-All */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {!isAdminRoute && <Footer />}
        {!isAdminRoute && <FloatingWhatsApp />}

        <ProductEnquiryModal
          product={null}
          isOpen={isQuoteModalOpen}
          onClose={() => setIsQuoteModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
