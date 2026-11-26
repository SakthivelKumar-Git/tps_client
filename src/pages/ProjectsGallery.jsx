import React, { useState } from 'react';
import { X, Eye, MapPin } from 'lucide-react';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';

export default function ProjectsGallery() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeLightbox, setActiveLightbox] = useState(null);

  const categories = ['All', 'Residential Pressure Pumps', 'Commercial Systems', 'Water Heaters & Solar', 'Water Softeners & Filtration'];

  const projects = [
    {
      id: 1,
      title: 'Luxury 4-Floor Villa Pressure Booster Installation',
      category: 'Residential Pressure Pumps',
      location: 'Fairlands, Salem',
      system: 'Grundfos CMBE Hydro-Pneumatic Booster Set',
      description: 'Complete installation of constant pressure booster system with bypass loop, non-return manifold, and acoustic baseplate isolation across 6 luxury bathrooms.',
      image: '/assets/images/booster-pump-ref.png'
    },
    {
      id: 2,
      title: 'Commercial Centrifugal Monobloc & Overhead Tank Pumping',
      category: 'Commercial Systems',
      location: 'Omalur Main Road, Salem',
      system: 'KOEL Heavy-Duty Monobloc Pump 7.5 HP',
      description: 'High-discharge cast iron volute pump installation for continuous overhead water storage filling in multi-story commercial complex.',
      image: '/assets/images/pump-hero.jpg'
    },
    {
      id: 3,
      title: 'Thermodynamic Heat Pump Water Heating System',
      category: 'Water Heaters & Solar',
      location: 'Swarnapuri Annexe, Salem',
      system: 'SPARK-3X 300L Domestic Heat Pump',
      description: 'Installation of thermodynamic heat pump delivering continuous 60°C hot water with substantial power savings compared to standard geysers.',
      image: '/assets/images/spark3x-heatpump.jpg'
    },
    {
      id: 4,
      title: 'Ion-Exchange Automatic Water Softener Setup',
      category: 'Water Softeners & Filtration',
      location: 'Kuranguchavadi, Salem',
      system: '3M Demand-Initiated Water Softener',
      description: 'Whole-house water softening plant treating hard borewell water to prevent limescale buildup across luxury plumbing fittings.',
      image: '/assets/images/3m-softener.jpg'
    },
    {
      id: 5,
      title: 'Commercial Rooftop Solar Water Heating Manifold',
      category: 'Water Heaters & Solar',
      location: 'Kandhampatty, Salem',
      system: 'V-Guard 500 LPD Evacuated Tube Collector System',
      description: 'Heavy-gauge stainless steel insulated storage tank and high-absorption borosilicate glass collector manifold with electric backup heating.',
      image: '/assets/images/vguard-solar.jpg'
    },
    {
      id: 6,
      title: 'Vortex Rainwater Harvesting Filtration Line',
      category: 'Water Softeners & Filtration',
      location: 'Yercaud Foothills, Salem',
      system: 'WISY WFF 100 German Rainwater Filter',
      description: 'Self-cleaning vortex filter extracting debris-free rainwater from 220 m² roof area directly to underground recharge borewell.',
      image: '/assets/images/wisy-filter.jpg'
    }
  ];

  const filteredProjects =
    activeFilter === 'All' ? projects : projects.filter((p) => p.category === activeFilter);

  return (
    <div className="bg-white">
      <section className="relative py-16 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Installations Portfolio
            </span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl text-brand-navy">
              Installations Across Salem &amp; Tamil Nadu
            </h1>
            <p className="mt-3 text-sm sm:text-base text-brand-slate leading-relaxed">
              Residential pressure booster systems, commercial pumping stations, solar water heating, and water treatment installations.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                activeFilter === cat
                  ? 'bg-brand-navy text-white shadow-sm'
                  : 'bg-brand-light text-brand-slate hover:text-brand-navy border border-slate-200/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <StaggerContainer key={activeFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((item) => (
            <StaggerItem key={item.id}>
              <div
                onClick={() => setActiveLightbox(item)}
                className="group bg-white rounded-2xl border border-slate-200/75 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between h-full"
              >
                <div className="relative h-56 bg-brand-light/70 overflow-hidden flex items-center justify-center p-4 border-b border-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-brand-navy/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="p-3 bg-white/95 rounded-full text-brand-navy shadow-md">
                      <Eye className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5 text-[11px] text-brand-orange font-semibold mb-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{item.location}</span>
                    </div>
                    <h3 className="font-heading font-bold text-base text-brand-navy group-hover:text-brand-blue transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-brand-slate line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-brand-slate flex justify-between items-center">
                    <span className="font-semibold text-brand-dark truncate">{item.system}</span>
                    <span className="text-brand-blue font-semibold shrink-0 ml-2">View &rarr;</span>
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>

      {activeLightbox && (
        <div
          onClick={() => setActiveLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setActiveLightbox(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-brand-navy hover:bg-brand-light"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="h-64 sm:h-72 w-full rounded-2xl overflow-hidden bg-brand-light mb-5 flex items-center justify-center p-4">
              <img
                src={activeLightbox.image}
                alt={activeLightbox.title}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center space-x-2 text-xs font-semibold text-brand-orange">
                <MapPin className="w-4 h-4" />
                <span>{activeLightbox.location}</span>
                <span className="text-slate-300">·</span>
                <span className="text-brand-blue">{activeLightbox.category}</span>
              </div>

              <h3 className="font-heading font-bold text-xl text-brand-navy">
                {activeLightbox.title}
              </h3>

              <p className="text-xs sm:text-sm text-brand-slate leading-relaxed">
                {activeLightbox.description}
              </p>

              <div className="p-3.5 bg-brand-light rounded-xl text-xs">
                <strong className="text-brand-navy block">Equipment Installed</strong>
                <span className="text-brand-slate">{activeLightbox.system}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
