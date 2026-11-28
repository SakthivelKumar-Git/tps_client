import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Phone, RefreshCw } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';
import ServiceBookingModal from '../components/ServiceBookingModal';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { useCompany } from '../context/CompanyContext';
import { api } from '../services/api';

const CATEGORIES = [
  'All', 'Installation', 'Repair & Servicing', 'Maintenance',
  'Heating Solutions', 'Automation', 'Water Harvesting', 'Water Softening'
];

const categoryName = (category) => typeof category === 'string' ? category : category?.name || '';

const categoryMatches = (serviceCategory, selected) => {
  const value = categoryName(serviceCategory).trim().toLowerCase();
  const filter = selected.toLowerCase();
  if (filter === 'repair & servicing') return value.includes('repair') || value.includes('servicing');
  return value === filter || value.includes(filter);
};

export default function Services() {
  const { company: companyData } = useCompany();
  const [services, setServices] = useState([]);
  const [serviceCategories, setServiceCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [servicesResult, categoriesResult] = await Promise.allSettled([
        api.getServices(), api.getServiceCategories()
      ]);
      if (servicesResult.status === 'rejected') throw servicesResult.reason;
      const data = servicesResult.value;
      if (!Array.isArray(data)) throw new Error('The services response was not in the expected format.');
      setServices(data.filter((service) => service && service.isActive !== false));
      if (categoriesResult.status === 'fulfilled' && Array.isArray(categoriesResult.value)) {
        setServiceCategories(categoriesResult.value.map(categoryName).filter(Boolean));
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Services could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadServices(); }, [loadServices]);

  const filteredServices = useMemo(() => activeCategory === 'All'
    ? services
    : services.filter((service) => categoryMatches(service.category, activeCategory)), [services, activeCategory]);
  const categories = useMemo(() => [...new Set([...CATEGORIES.slice(1), ...serviceCategories])], [serviceCategories]);

  const handleBookService = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative py-16 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">Technical Engineering Services</span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl text-brand-navy">Water Pump, Motor &amp; Heating Services</h1>
            <p className="mt-3 text-sm sm:text-base text-brand-slate leading-relaxed">
              Certified installation, diagnostics, rewinding, descaling, and preventive maintenance across Salem and surrounding regions.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center" aria-label="Filter services by category">
          {['All', ...categories].map((cat) => (
            <button key={cat} type="button" onClick={() => setActiveCategory(cat)} aria-pressed={activeCategory === cat}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${activeCategory === cat
                ? 'bg-brand-navy text-white shadow-sm' : 'bg-brand-light text-brand-slate hover:text-brand-navy border border-slate-200/70'}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-3 mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-brand-slate" aria-live="polite">
            {loading ? 'Loading services…' : error ? 'Services are temporarily unavailable.' : `${services.length} ${services.length === 1 ? 'service' : 'services'} available`}
          </p>
          {services.length > 0 && activeCategory !== 'All' && !loading && !error && (
            <button type="button" onClick={() => setActiveCategory('All')} className="text-sm font-semibold text-brand-blue hover:text-brand-orange">View all {services.length} services</button>
          )}
        </div>

        {error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <AlertCircle className="mx-auto mb-2 h-6 w-6 text-red-600" />
            <p className="text-sm text-red-800">{error}</p>
            <button type="button" onClick={loadServices} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue">
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        ) : loading ? (
          <div className="py-12 text-center text-sm text-brand-slate" role="status">Loading services…</div>
        ) : filteredServices.length ? (
          <StaggerContainer key={activeCategory} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service, index) => (
              <StaggerItem key={service.id || service._id || `${service.title}-${index}`}>
                <ServiceCard service={{ ...service, category: categoryName(service.category) }} onBookService={handleBookService} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <p className="font-semibold text-brand-navy">No services found in this category.</p>
            <button type="button" onClick={() => setActiveCategory('All')} className="mt-3 text-sm font-semibold text-brand-blue hover:text-brand-orange">View all services</button>
          </div>
        )}

        <Reveal className="mt-10 bg-brand-light rounded-3xl border border-slate-200/75 p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">Service Standard</span>
            <h3 className="font-heading font-bold text-2xl text-brand-navy">Certified Technicians &amp; Genuine OEM Spares</h3>
            <p className="text-xs sm:text-sm text-brand-slate leading-relaxed">
              We service Grundfos, KOEL, Ventura, SPARK-3X, Racold, V-Guard, WISY, Sinicon, and 3M systems across Salem city, Omalur, Swarnapuri, Kuranguchavadi, and surrounding industrial hubs.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
            <button type="button" onClick={() => handleBookService(null)} className="py-3 px-6 rounded-full bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-xs shadow-brand-orange transition-all">Request On-Site Service</button>
            <a href={`tel:${companyData.secondaryPhone}`} className="py-3 px-6 rounded-full bg-white hover:bg-slate-50 text-brand-navy font-semibold text-xs border border-slate-200 flex items-center justify-center gap-2">
              <Phone className="w-3.5 h-3.5 text-brand-blue" /><span>+91 94866 66645</span>
            </a>
          </div>
        </Reveal>
      </section>

      <ServiceBookingModal service={selectedService} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
