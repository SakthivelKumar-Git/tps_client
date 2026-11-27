import React from 'react';
import { MessageSquare, PhoneCall } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';

export default function FloatingWhatsApp() {
  const { company: companyData } = useCompany();
  const whatsappUrl = `https://wa.me/${companyData.whatsapp.number}?text=${encodeURIComponent(companyData.whatsapp.defaultMessage || 'Hello True Power Solutions, I would like to enquire about your products and services.')}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-3">
      {/* Quick Call Button on mobile */}
      <a
        href={`tel:${companyData.primaryPhone}`}
        className="sm:hidden flex items-center justify-center w-12 h-12 rounded-full bg-brand-navy text-white shadow-xl hover:bg-brand-blue transition-transform hover:scale-110 active:scale-95 border-2 border-brand-bright"
        title="Call True Power Solutions"
        aria-label="Call True Power Solutions"
      >
        <PhoneCall className="w-5 h-5 text-brand-orange" />
      </a>

      {/* Floating WhatsApp Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 text-white shadow-2xl hover:bg-emerald-600 transition-all duration-300 hover:scale-110 active:scale-95 border-2 border-white"
        title="Chat on WhatsApp with True Power Solutions"
        aria-label="Chat with True Power Solutions on WhatsApp"
      >
        {/* Pulse ring animation */}
        <span className="absolute -inset-1 rounded-full bg-emerald-500 animate-ping opacity-60 pointer-events-none" />

        {/* WhatsApp Icon */}
        <MessageSquare className="w-7 h-7 relative z-10 fill-current" />

        {/* Hover Tooltip on desktop */}
        <span className="hidden md:group-hover:flex absolute right-16 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-[#082B55] text-white text-xs font-semibold rounded-lg shadow-xl whitespace-nowrap border border-brand-bright/30 items-center space-x-1.5 pointer-events-none transition-all">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Chat with Engineer on WhatsApp</span>
        </span>
      </a>
    </div>
  );
}
