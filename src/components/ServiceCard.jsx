import React, { useState } from 'react';
import {
  Gauge,
  Wrench,
  Activity,
  Cpu,
  Flame,
  ShieldAlert,
  Sun,
  Sliders,
  Droplets,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { apiAssetUrl } from '../services/api';
import { ImageWithLoader } from './common/Loaders';

const iconMap = {
  Gauge,
  Wrench,
  Activity,
  Cpu,
  Flame,
  ShieldAlert,
  Sun,
  Sliders,
  Droplets,
  Sparkles
};

export default function ServiceCard({ service, onBookService }) {
  const IconComponent = iconMap[service.iconName || service.icon] || Wrench;
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(service.imageUrl) && !imgError;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/75 shadow-card hover:shadow-card-hover hover:-translate-y-1 hover:bg-gradient-to-b hover:from-white hover:to-brand-light/40 transition-all duration-300 overflow-hidden flex flex-col justify-between h-full">
      <div>
        {hasImage ? (
          <div className="relative h-44 w-full bg-brand-light/60 border-b border-slate-100 overflow-hidden">
            <ImageWithLoader
              src={apiAssetUrl(service.imageUrl)}
              alt={service.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              fallback={
                <div className="w-full h-full flex items-center justify-center text-brand-blue/40">
                  <IconComponent className="w-10 h-10" />
                </div>
              }
            />
            <div className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200/70 flex items-center justify-center text-brand-blue shadow-sm">
              <IconComponent className="w-4 h-4" />
            </div>
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-brand-navy/85 text-white text-[10px] font-semibold tracking-wide backdrop-blur-sm">
              {service.category}
            </span>
          </div>
        ) : (
          <div className="px-6 pt-6 flex items-center justify-between">
            <div className="w-11 h-11 rounded-xl bg-brand-light border border-brand-blue/10 flex items-center justify-center text-brand-blue group-hover:bg-brand-blue group-hover:text-white transition-all duration-300">
              <IconComponent className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <span className="text-[11px] font-medium text-brand-slate">
              {service.category}
            </span>
          </div>
        )}

        <div className="p-6 pt-5">
          <h3 className="font-heading font-bold text-base text-brand-navy group-hover:text-brand-blue transition-colors">
            {service.title}
          </h3>

          <p className="mt-2 text-xs text-brand-slate leading-relaxed">
            {service.shortDescription || service.description}
          </p>

          {Array.isArray(service.pumpModels) && service.pumpModels.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {service.pumpModels.slice(0, 3).map((pm, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-brand-light text-brand-navy text-[10px] font-semibold border border-slate-200/70"
                >
                  {pm.name || pm.driveType}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-6 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onBookService && onBookService(service)}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-brand-blue group-hover:text-brand-orange transition-colors"
        >
          <span>Explore &amp; Book Service</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
