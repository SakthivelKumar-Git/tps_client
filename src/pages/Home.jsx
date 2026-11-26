import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Phone, CheckCircle2, ShieldCheck, Wrench, Headphones } from 'lucide-react';
import Hero3D from '../components/Hero3D';
import EngineeringBackground from '../components/EngineeringBackground';
import BrandMarquee from '../components/BrandMarquee';
import ServiceCard from '../components/ServiceCard';
import ServiceBookingModal from '../components/ServiceBookingModal';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { companyData } from '../data/companyData';
import { servicesData } from '../data/servicesData';
import { api } from '../services/api';

const HERO_EASE = [0.22, 1, 0.36, 1];

export default function Home() {
  const [services, setServices] = useState(servicesData);
  const [selectedService, setSelectedService] = useState(null);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

  useEffect(() => {
    api.getServices()
      .then((srvs) => {
        if (Array.isArray(srvs) && srvs.length > 0) setServices(srvs);
      })
      .catch(() => {});
  }, []);

  const handleBookService = (service) => {
    setSelectedService(service);
    setIsServiceModalOpen(true);
  };

  return (
    <div className="bg-white">
      {/* 1. MINIMALIST SPLIT-SCREEN HERO SECTION */}
      <section className="relative overflow-hidden bg-hero-radial pt-10 pb-16 lg:pt-14 lg:pb-24 border-b border-slate-100">
        <EngineeringBackground variant="hero" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* Left Content (~45%) */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: HERO_EASE }}
              >
                <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
                  AUTHORISED CHANNEL PARTNER · SALEM, TAMIL NADU
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: HERO_EASE }}
                className="font-heading font-bold text-3xl sm:text-4xl lg:text-[46px] xl:text-[50px] text-brand-navy leading-[1.08] max-w-xl"
              >
                POWERING YOUR WATER SYSTEMS WITH{' '}
                <span className="text-brand-orange">PRECISION.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18, ease: HERO_EASE }}
                className="text-sm sm:text-base text-brand-slate leading-relaxed max-w-md"
              >
                Reliable pressure pump solutions, professional installation and expert technical support from leading global brands.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28, ease: HERO_EASE }}
                className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
              >
                <Link
                  to="/products"
                  className="group inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-full text-xs font-bold tracking-wide text-white bg-brand-orange hover:bg-brand-orange-hover shadow-brand-orange hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span>EXPLORE PRODUCTS</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <button
                  type="button"
                  onClick={() => handleBookService(null)}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-xs font-bold tracking-wide text-brand-navy bg-white hover:bg-brand-light border border-slate-200 hover:border-brand-blue/40 hover:-translate-y-0.5 transition-all duration-200"
                >
                  BOOK A SERVICE
                </button>
              </motion.div>

              {/* Direct Phone Row */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.36, ease: HERO_EASE }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-brand-navy pt-1"
              >
                <Phone className="w-3.5 h-3.5 text-brand-blue" />
                <a href={`tel:${companyData.primaryPhone}`} className="hover:text-brand-orange transition-colors">
                  91597 87878
                </a>
                <span className="text-slate-300">|</span>
                <a href={`tel:${companyData.secondaryPhone}`} className="hover:text-brand-orange transition-colors">
                  94866 66645
                </a>
              </motion.div>

              {/* Three Minimal Trust Indicators */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.44, ease: HERO_EASE }}
                className="pt-5 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-brand-slate"
              >
                <div className="inline-flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-brand-blue shrink-0" />
                  <span className="font-medium text-brand-dark">Authorised Brand Partner</span>
                </div>
                <div className="inline-flex items-center space-x-1.5">
                  <Headphones className="w-4 h-4 text-brand-blue shrink-0" />
                  <span className="font-medium text-brand-dark">Professional Technical Support</span>
                </div>
                <div className="inline-flex items-center space-x-1.5">
                  <Wrench className="w-4 h-4 text-brand-orange shrink-0" />
                  <span className="font-medium text-brand-dark">Salem On-Site Service</span>
                </div>
              </motion.div>
            </div>

            {/* Right 3D Booster Pump Centerpiece (~55%) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15, ease: HERO_EASE }}
              className="lg:col-span-7"
            >
              <Hero3D />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. AUTHORISED BRANDS SHOWCASE */}
      <BrandMarquee />

      {/* 3. ABOUT TRUE POWER SOLUTIONS (Opposite Side Scroll Reveals) */}
      <section className="relative py-20 lg:py-24 bg-brand-light/70 overflow-hidden">
        <EngineeringBackground variant="light" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <Reveal x={-24} y={0} duration={0.65} className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden bg-white p-6 sm:p-8 border border-slate-200/70 shadow-minimal">
                <img
                  src="/assets/images/booster-pump-ref.png"
                  alt="True Power Solutions Engineered Pressure Booster System"
                  className="w-full h-72 sm:h-80 object-contain"
                  loading="lazy"
                />
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-orange block">
                      Technical Leadership
                    </span>
                    <span className="font-heading font-bold text-brand-navy text-sm">
                      {companyData.proprietor}
                    </span>
                  </div>
                  <span className="text-brand-slate text-[11px]">Salem, Tamil Nadu</span>
                </div>
              </div>
            </Reveal>

            <Reveal x={24} y={0} duration={0.65} delay={0.1} className="lg:col-span-6 space-y-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
                About True Power Solutions
              </span>

              <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-brand-navy leading-tight">
                Reliable Water Solutions. Powerful Performance.
              </h2>

              <p className="text-sm sm:text-base text-brand-dark/90 leading-relaxed">
                TRUE POWER SOLUTIONS provides professional water pump and water management solutions, supporting customers with quality products, technical guidance, installation, servicing and maintenance.
              </p>

              <p className="text-sm text-brand-slate leading-relaxed">
                As an authorised channel partner for leading brands, we deliver reliable products and dependable engineering support for residential, commercial, and industrial applications.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-white border border-slate-200/70">
                  <span className="font-heading font-bold text-brand-navy block">Turnkey Engineering</span>
                  <span className="text-brand-slate mt-1 block">Sizing, manifold installation, testing, and preventive care.</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/70">
                  <span className="font-heading font-bold text-brand-navy block">Genuine OEM Spares</span>
                  <span className="text-brand-slate mt-1 block">100% factory-sourced components with manufacturer warranty.</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/about"
                  className="group inline-flex items-center space-x-2 text-xs font-semibold text-brand-blue hover:text-brand-orange transition-colors"
                >
                  <span>Learn about our engineering standards</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. SERVICES SECTION */}
      <section className="relative py-20 lg:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
                Technical Services
              </span>
              <h2 className="mt-2 font-heading font-bold text-2xl sm:text-3xl text-brand-navy">
                Certified Installation, Repair &amp; Maintenance
              </h2>
            </div>

            <Link
              to="/services"
              className="group inline-flex items-center space-x-1.5 text-xs font-semibold text-brand-blue hover:text-brand-orange transition-colors"
            >
              <span>View All 10 Services</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.slice(0, 6).map((service) => (
              <StaggerItem key={service.id}>
                <ServiceCard service={service} onBookService={handleBookService} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 5. WHY CHOOSE US (Deep Navy Premium Section with Electronic Engineering Background) */}
      <section className="relative py-20 lg:py-24 bg-brand-navy text-white overflow-hidden">
        <EngineeringBackground variant="navy" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal className="max-w-2xl mb-12">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">
              The True Power Standard
            </span>
            <h2 className="mt-2 font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-white">
              Why Customers &amp; Businesses Rely on Us
            </h2>
          </Reveal>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {companyData.whyChooseUs.map((benefit, idx) => (
              <StaggerItem key={idx}>
                <div className="h-full p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:border-brand-bright/30 transition-all duration-300">
                  <CheckCircle2 className="w-5 h-5 text-brand-orange mb-4" />
                  <h3 className="font-heading font-semibold text-base text-white">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-300/90 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 7. MINIMALIST CONSULTATION CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="bg-brand-light rounded-3xl border border-slate-200/70 p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">
                Technical Consultation · Salem
              </span>
              <h3 className="font-heading font-bold text-2xl sm:text-3xl text-brand-navy">
                Need Help Selecting the Right Water System?
              </h3>
              <p className="text-sm text-brand-slate leading-relaxed">
                Speak directly with <strong className="text-brand-navy">{companyData.proprietor}</strong> for pump sizing, site inspections, and authorised brand quotations.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
              <a
                href={`tel:${companyData.primaryPhone}`}
                className="inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-full text-xs font-bold text-white bg-brand-navy hover:bg-brand-blue transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-brand-orange" />
                <span>+91 91597 87878</span>
              </a>

              <Link
                to="/contact"
                className="group inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orange-hover shadow-brand-orange transition-all"
              >
                <span>Contact Our Office</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Modals */}
      <ServiceBookingModal
        service={selectedService}
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
      />
    </div>
  );
}
