import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MessageSquare, Menu, X, ArrowRight } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';
import { apiAssetUrl } from '../services/api';

export default function Navbar({ onOpenQuoteModal }) {
  const { company: companyData } = useCompany();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Brands', path: '/brands' },
    // { name: 'Products', path: '/products' },
    { name: 'Projects', path: '/projects' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-minimal border-b border-slate-200/80 py-2.5'
          : 'bg-white/95 backdrop-blur-sm border-b border-slate-100 py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Official TRUE POWER SOLUTIONS Transparent Logo */}
          <Link to="/" className="flex items-center shrink-0 group focus:outline-none">
            <img
              src={apiAssetUrl(companyData.logoUrl) || '/assets/images/tps-logo.png'}
              alt={companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}
              className="h-10 sm:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>

          {/* Centre: Minimal Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`relative px-3 py-2 text-[13px] font-medium transition-colors duration-200 ${
                    active
                      ? 'text-brand-blue font-semibold'
                      : 'text-brand-dark/80 hover:text-brand-blue'
                  }`}
                >
                  <span>{link.name}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute left-3 right-3 bottom-0.5 h-[2px] rounded-full bg-brand-blue"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Call Now & Get a Quote */}
          <div className="hidden sm:flex items-center space-x-2.5 shrink-0">
            <a
              href={`tel:${companyData.primaryPhone}`}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-brand-navy hover:text-brand-blue hover:bg-brand-light transition-all duration-200"
            >
              <Phone className="w-3.5 h-3.5 text-brand-blue" />
              <span>Call Now</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenQuoteModal && onOpenQuoteModal()}
              className="group inline-flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover shadow-sm hover:shadow-brand-orange hover:-translate-y-0.5 transition-all duration-200 active:scale-95"
            >
              <span>Get a Quote</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-xl text-brand-navy hover:text-brand-blue hover:bg-brand-light transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="lg:hidden overflow-hidden bg-white border-t border-slate-100 shadow-xl"
          >
            <div className="px-4 pt-3 pb-6 space-y-3">
              <div className="space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors ${
                      isActive(link.path)
                        ? 'bg-brand-light text-brand-blue font-semibold'
                        : 'text-brand-dark hover:bg-slate-50'
                    }`}
                  >
                    <span>{link.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${companyData.primaryPhone}`}
                  className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-brand-light text-brand-navy font-semibold text-xs border border-slate-200/80"
                >
                  <Phone className="w-3.5 h-3.5 text-brand-blue" />
                  <span>Call Now</span>
                </a>

                <a
                  href={`https://wa.me/${companyData.whatsapp.number}?text=${encodeURIComponent(companyData.whatsapp.defaultMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-semibold text-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  if (onOpenQuoteModal) onOpenQuoteModal();
                }}
                className="w-full py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-xs shadow-brand-orange flex items-center justify-center space-x-1.5"
              >
                <span>Get a Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
