import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal, StaggerContainer, StaggerItem } from './MotionPrimitives';
import { brandsData } from '../data/brandsData';
import { api } from '../services/api';

export default function BrandMarquee() {
  const [brands, setBrands] = useState(brandsData);

  useEffect(() => {
    api.getBrands()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setBrands(list);
      })
      .catch(() => {});
  }, []);

  return (
    <section className="py-20 bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Authorised Channel Partner
            </span>
            <h2 className="mt-2 font-heading font-bold text-2xl sm:text-3xl text-brand-navy">
              Global &amp; National Water Engineering Brands
            </h2>
          </div>
          <Link
            to="/brands"
            className="group inline-flex items-center space-x-1.5 text-xs font-semibold text-brand-blue hover:text-brand-orange transition-colors"
          >
            <span>Explore All Brands</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {brands.map((brand) => (
            <StaggerItem key={brand.id}>
              <Link
                to={`/products?brand=${encodeURIComponent(brand.name)}`}
                className="group bg-white rounded-2xl border border-slate-200/75 p-5 flex flex-col items-center justify-between text-center h-full transition-all duration-300 hover:border-brand-blue/40 hover:shadow-card-hover hover:-translate-y-0.5"
              >
                <div className="h-14 w-full flex items-center justify-center p-2 mb-3">
                  <img
                    src={brand.logoUrl}
                    alt={`${brand.name} Authorised Partner`}
                    className="max-h-full max-w-[85%] object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>

                <div className="w-full pt-3 border-t border-slate-100">
                  <span className="font-heading font-semibold text-xs text-brand-navy group-hover:text-brand-blue transition-colors block">
                    {brand.name}
                  </span>
                  <span className="text-[11px] text-brand-slate truncate block mt-0.5">
                    {brand.category}
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
