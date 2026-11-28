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
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = service.imageUrl || service.image;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/75 shadow-card hover:shadow-card-hover hover:-translate-y-1 hover:bg-gradient-to-b hover:from-white hover:to-brand-light/40 transition-all duration-300 p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-brand-light border border-brand-blue/10 flex items-center justify-center text-brand-blue group-hover:bg-brand-blue group-hover:text-white transition-all duration-300 shrink-0">
            {imageUrl && !imageFailed ? (
              <img src={imageUrl} alt="" loading="lazy" onError={() => setImageFailed(true)} className="w-full h-full rounded-xl object-cover" />
            ) : (
              <IconComponent className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
            )}
          </div>
          <span className="text-[11px] font-medium text-brand-slate">
            {service.category}
          </span>
        </div>

        <h3 className="font-heading font-bold text-base text-brand-navy group-hover:text-brand-blue transition-colors">
          {service.title}
        </h3>

        <p className="mt-2 text-xs text-brand-slate leading-relaxed">
          {service.shortDescription || service.description}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onBookService && onBookService(service)}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-brand-blue group-hover:text-brand-orange transition-colors"
        >
          <span>Book Service</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
