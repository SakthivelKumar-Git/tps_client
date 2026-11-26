import React, { useState, useEffect } from 'react';
import { Phone } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';
import ServiceBookingModal from '../components/ServiceBookingModal';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { servicesData } from '../data/servicesData';
import { companyData } from '../data/companyData';
import { api } from '../services/api';

export default function Services() {
  const [services, setServices] = useState(servicesData);
  const [selectedService, setSelectedService] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    api.getServices()
      .then((srvs) => {
        if (Array.isArray(srvs) && srvs.length > 0) setServices(srvs);
      })
      .catch(() => {});
  }, []);

  const categories = [
    'All',
    'Installation',
    'Repair & Servicing',
    'Maintenance',
    'Heating Solutions',
    'Automation',
    'Water Harvesting',
    'Water Softening'
  ];

  const filteredServices =
    activeCategory === 'All'
      ? services
      : services.filter((s) => s.category.toLowerCase().includes(activeCategory.toLowerCase()));

  const handleBookService = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white">
      <section className="relative py-16 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Technical Engineering Services
            </span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl text-brand-navy">
              Water Pump, Motor &amp; Heating Services
            </h1>
            <p className="mt-3 text-sm sm:text-base text-brand-slate leading-relaxed">
              Certified installation, diagnostics, rewinding, descaling, and preventive maintenance across Salem and surrounding regions.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-brand-navy text-white shadow-sm'
                  : 'bg-brand-light text-brand-slate hover:text-brand-navy border border-slate-200/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <StaggerContainer key={activeCategory} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <StaggerItem key={service.id}>
              <ServiceCard service={service} onBookService={handleBookService} />
            </StaggerItem>
          ))}
        </StaggerContainer>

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
              href={`tel:${companyData.secondaryPhone}`}
              className="py-3 px-6 rounded-full bg-white hover:bg-slate-50 text-brand-navy font-semibold text-xs border border-slate-200 flex items-center justify-center space-x-2"
            >
              <Phone className="w-3.5 h-3.5 text-brand-blue" />
              <span>+91 94866 66645</span>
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
