import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Phone, Search, RefreshCw, AlertCircle, Wrench } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';
import ServiceBookingModal from '../components/ServiceBookingModal';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { useCompany } from '../context/CompanyContext';
import { api } from '../services/api';

const BASE_CATEGORIES = [
  'All Services',
  'Pressure Pumps',
  'Installation',
  'Repair & Servicing',
  'Maintenance',
  'Heating Solutions',
  'Water Treatment',
  'Automation',
  'Water Harvesting'
];

const CATEGORY_MATCHERS = {
  'All Services': () => true,
  'Pressure Pumps': (s) =>
    /pressure|pump|vfd|booster/i.test(`${s.category} ${s.title} ${s.shortDescription}`),
  Installation: (s) =>
    /install/i.test(`${s.category} ${s.title} ${s.shortDescription}`),
  'Repair & Servicing': (s) =>
    /repair|servic|motor/i.test(`${s.category} ${s.title} ${s.shortDescription}`),
  Maintenance: (s) =>
    /maint|amc|preventive/i.test(`${s.category} ${s.title} ${s.shortDescription}`),
  'Heating Solutions': (s) =>
    /heat|solar/i.test(`${s.category} ${s.title} ${s.shortDescription}`),
  'Water Treatment': (s) =>
    /ro |softener|treatment|purif/i.test(`${s.category} ${s.title} ${s.shortDescription}`),
  Automation: (s) =>
    /controller|automat|vfd|sinicon/i.test(`${s.category} ${s.title} ${s.shortDescription}`),
  'Water Harvesting': (s) =>
    /rainwater|harvest/i.test(`${s.category} ${s.title} ${s.shortDescription}`)
};

export default function Services() {
  const { company: companyData } = useCompany();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All Services');
  const [search, setSearch] = useState('');

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const srvs = await api.getServices();
      setServices(Array.isArray(srvs) ? srvs.filter((s) => s.isActive !== false) : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load services. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
    window.addEventListener('website-content-updated', loadServices);
    return () => window.removeEventListener('website-content-updated', loadServices);
  }, [loadServices]);

  const categories = useMemo(() => {
    const dynamicCats = services.map((s) => s.category).filter(Boolean);
    const merged = [...BASE_CATEGORIES];
    dynamicCats.forEach((c) => {
      if (!merged.some((m) => m.toLowerCase() === c.toLowerCase())) {
        merged.push(c);
      }
    });
    return merged;
  }, [services]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      const matcher = CATEGORY_MATCHERS[activeCategory];
      const matchesCategory = matcher
        ? matcher(s)
        : (s.category || '').toLowerCase() === activeCategory.toLowerCase();
      if (!matchesCategory) return false;
      if (!q) return true;
      return `${s.title} ${s.category} ${s.shortDescription} ${s.description}`.toLowerCase().includes(q);
    });
  }, [services, activeCategory, search]);

  const handleBookService = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative py-14 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Technical Engineering Services
            </span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl text-brand-navy">
              Complete Pump, Water &amp; Heating Solutions
            </h1>
            <p className="mt-3 text-sm sm:text-base text-brand-slate leading-relaxed">
              VFD &amp; Non-VFD pressure pumps, heat pumps, RO plants, water softeners, rainwater harvesting, and solar water heaters across Salem and surrounding regions.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-2xl border border-slate-200/80 bg-brand-light/55 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search services (e.g. VFD, RO, Heat Pump)..."
                className="w-full pl-10 pr-4 py-2 rounded-xl text-xs border border-slate-200 bg-white text-brand-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 text-xs font-medium text-brand-slate">
                Showing <strong className="mx-1 text-brand-navy">{filteredServices.length}</strong> of{' '}
                <strong className="ml-1 text-brand-navy">{services.length}</strong> services
              </span>
              {(activeCategory !== 'All Services' || search) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All Services');
                    setSearch('');
                  }}
                  className="text-xs font-semibold text-brand-orange hover:text-brand-navy transition-colors whitespace-nowrap"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-brand-navy text-white shadow-sm'
                    : 'bg-white text-brand-slate hover:text-brand-navy hover:border-brand-blue/40 border border-slate-200/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading services">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-2xl border border-slate-200/70 bg-white overflow-hidden">
                <div className="h-44 w-full tps-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-3/4 rounded tps-shimmer" />
                  <div className="h-3 w-full rounded tps-shimmer" />
                  <div className="h-3 w-2/3 rounded tps-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="text-sm font-medium text-rose-800">{error}</p>
            <button
              type="button"
              onClick={loadServices}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-navy text-white text-xs font-semibold hover:bg-brand-blue transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-brand-light/50 p-10 text-center space-y-2">
            <Wrench className="w-8 h-8 text-brand-blue/60 mx-auto" />
            <h3 className="font-heading font-bold text-base text-brand-navy">
              No matching services found
            </h3>
            <p className="text-xs text-brand-slate">
              Try selecting another category or clearing your search filter.
            </p>
            {(activeCategory !== 'All Services' || search) && (
              <button
                type="button"
                onClick={() => { setActiveCategory('All Services'); setSearch(''); }}
                className="mt-2 inline-flex items-center px-4 py-2 rounded-full bg-brand-navy text-white text-xs font-semibold hover:bg-brand-blue transition-colors"
              >
                Show All Services
              </button>
            )}
          </div>
        ) : (
          <StaggerContainer key={activeCategory} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <StaggerItem key={service.id}>
                <ServiceCard service={service} onBookService={handleBookService} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        <Reveal className="bg-brand-light rounded-3xl border border-slate-200/75 p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">
              Service Standard
            </span>
            <h3 className="font-heading font-bold text-2xl text-brand-navy">
              Certified Technicians &amp; Genuine OEM Spares
            </h3>
            <p className="text-xs sm:text-sm text-brand-slate leading-relaxed">
              We service Grundfos, KOEL, Ventura, SPARK-3X, Racold, V-Guard, WISY, Sinicon, and 3M systems across Salem city, Omalur, Swarnapuri, Kuranguchavadi, and surrounding industrial hubs.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => handleBookService(null)}
              className="py-3 px-6 rounded-full bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-xs shadow-brand-orange transition-all"
            >
              Request On-Site Service
            </button>
            <a
              href={`tel:+91${String(companyData.secondaryPhone || '9486666645').replace(/\D/g, '').replace(/^91/, '')}`}
              className="py-3 px-6 rounded-full bg-white hover:bg-slate-50 text-brand-navy font-semibold text-xs border border-slate-200 flex items-center justify-center space-x-2"
            >
              <Phone className="w-3.5 h-3.5 text-brand-blue" />
              <span>{companyData.secondaryPhone || '+91 94866 66645'}</span>
            </a>
          </div>
        </Reveal>
      </div>

      <ServiceBookingModal
        service={selectedService}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
