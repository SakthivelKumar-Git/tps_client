import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { brandsData } from '../data/brandsData';
import { api } from '../services/api';

export default function Brands() {
  const [brands, setBrands] = useState(brandsData);

  useEffect(() => {
    api.getBrands()
      .then((brs) => {
        if (Array.isArray(brs) && brs.length > 0) setBrands(brs);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-white">
      <section className="relative py-16 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Authorised Channel Partnership
            </span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl text-brand-navy">
              Our Authorised Engineering Brands
            </h1>
            <p className="mt-3 text-sm sm:text-base text-brand-slate leading-relaxed">
              TRUE POWER SOLUTIONS represents premier global and Indian water pump, motor, heat pump, water heater, rainwater filter, and automation manufacturers.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands.map((brand) => (
            <StaggerItem key={brand.id}>
              <div className="group bg-white rounded-2xl border border-slate-200/75 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col justify-between h-full">
                <div>
                  <div className="h-16 w-full flex items-center justify-start px-4 mb-5 bg-brand-light/60 rounded-xl border border-slate-100">
                    <img
                      src={brand.logoUrl}
                      alt={`${brand.name} Authorised Channel Partner`}
                      className="max-h-10 max-w-[85%] object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex items-center space-x-2 text-[11px] font-semibold mb-1.5">
                    <span className="text-brand-orange uppercase tracking-wider">{brand.origin}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-brand-blue">{brand.category}</span>
                  </div>

                  <h3 className="font-heading font-bold text-xl text-brand-navy group-hover:text-brand-blue transition-colors">
                    {brand.name}
                  </h3>

                  <p className="mt-2 text-xs text-brand-slate leading-relaxed">
                    {brand.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    to={`/products?brand=${encodeURIComponent(brand.name)}`}
                    className="group/btn inline-flex items-center space-x-1.5 text-xs font-semibold text-brand-blue hover:text-brand-orange transition-colors"
                  >
                    <span>View {brand.name} Products</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </div>
  );
}
