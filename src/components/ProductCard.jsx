import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';

export default function ProductCard({ product, onQuickEnquire }) {
  const { company: companyData } = useCompany();
  const whatsappProductMessage = `Hello True Power Solutions, I am interested in the ${product.name} (${product.brand} - ${product.category}). Please share pricing, availability, and technical installation details.`;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/75 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden">
      {/* Clean Minimal Image Presentation */}
      <Link
        to={`/products/${product.slug || product.id}`}
        className="relative h-56 bg-brand-light/70 p-6 flex items-center justify-center overflow-hidden border-b border-slate-100"
      >
        <img
          src={product.image}
          alt={product.name}
          className="max-h-full max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />

        <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-md bg-white/95 text-[11px] font-semibold text-brand-navy border border-slate-200/70">
          {product.brand}
        </span>
      </Link>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[11px] font-semibold text-brand-blue uppercase tracking-wider">
            {product.category}
          </span>
          <Link to={`/products/${product.slug || product.id}`}>
            <h3 className="mt-1.5 font-heading font-bold text-base text-brand-navy group-hover:text-brand-blue transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>
          <p className="mt-2 text-xs text-brand-slate line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        {/* Minimal Actions */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
          <Link
            to={`/products/${product.slug || product.id}`}
            className="flex-1 inline-flex items-center justify-center py-2.5 px-3 rounded-xl text-xs font-semibold text-brand-navy bg-brand-light hover:bg-blue-50 hover:text-brand-blue transition-colors"
          >
            View Details
          </Link>

          <button
            type="button"
            onClick={() => onQuickEnquire && onQuickEnquire(product)}
            className="group/btn flex-1 inline-flex items-center justify-center space-x-1 py-2.5 px-3 rounded-xl text-xs font-semibold text-white bg-brand-orange hover:bg-brand-orange-hover hover:shadow-brand-orange transition-all"
          >
            <span>Enquire Now</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </button>

          <a
            href={`https://wa.me/${companyData.whatsapp.number}?text=${encodeURIComponent(whatsappProductMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
            title="Enquire on WhatsApp"
            aria-label={`Enquire about ${product.name} on WhatsApp`}
          >
            <MessageSquare className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
