import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowUpRight, MessageSquare } from 'lucide-react';
import EngineeringBackground from './EngineeringBackground';
import { useCompany } from '../context/CompanyContext';
import { apiAssetUrl } from '../services/api';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { company: companyData, brands: brandsData } = useCompany();
  if (companyData.footerVisible === false) return null;

  const DEFAULT_ORDER = { company: 0, links: 1, brands: 2, contact: 3 };
  const sectionMap = {
    company: { visible: true, order: 0 },
    links: { visible: true, order: 1 },
    brands: { visible: true, order: 2 },
    contact: { visible: true, order: 3 }
  };

  if (Array.isArray(companyData.footerSections) && companyData.footerSections.length > 0) {
    companyData.footerSections.forEach((sec, idx) => {
      const key = typeof sec === 'string' ? sec : sec?.key;
      if (key && sectionMap[key]) {
        sectionMap[key] = {
          visible: typeof sec === 'object' ? sec.visible !== false : true,
          order: typeof sec === 'object' && sec.order !== undefined ? Number(sec.order) : idx
        };
      }
    });
  }

  const orderedVisibleKeys = Object.keys(DEFAULT_ORDER)
    .filter((key) => sectionMap[key].visible === true)
    .sort((a, b) => sectionMap[a].order - sectionMap[b].order);

  const gridColsClass =
    orderedVisibleKeys.length === 4
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-12'
      : orderedVisibleKeys.length === 3
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        : orderedVisibleKeys.length === 2
          ? 'grid-cols-1 md:grid-cols-2'
          : 'grid-cols-1 max-w-xl';

  const colSpanFor = (key) => {
    if (orderedVisibleKeys.length !== 4) return '';
    if (key === 'company' || key === 'contact') return 'lg:col-span-4';
    return 'lg:col-span-2';
  };

  const renderSection = (key) => {
    if (key === 'company') {
      return (
          <div key="company" className={`${colSpanFor('company')} space-y-4`}>
            <Link to="/" className="inline-block focus:outline-none">
              <img
                src={apiAssetUrl(companyData.logoUrl) || '/assets/images/tps-logo.png'}
                alt={companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}
                className="h-12 w-auto object-contain drop-shadow-md"
              />
              {/* <span className="mt-2 block font-heading text-sm font-bold text-white">
                {companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}
              </span> */}
            </Link>

            <p className="text-xs text-slate-300/90 leading-relaxed max-w-sm">
              {companyData.description ||
                'Authorised channel partner and technical service provider for leading water pump, pressure booster, electric motor, heat pump, water heater, rainwater filtration, and water softener brands in Salem, Tamil Nadu.'}
            </p>

            <div className="pt-1 text-xs">
              <span className="text-brand-orange font-semibold tracking-wider uppercase text-[10px] block">
                Technical Leadership
              </span>
              <span className="text-white font-medium">{companyData.proprietor}</span>
            </div>
          </div>
      );
    }

    if (key === 'links') {
      return (
          <div key="links" className="lg:col-span-2">
            <h3 className="font-heading text-xs font-bold text-white uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs">
              {(Array.isArray(companyData.quickLinks) && companyData.quickLinks.length > 0
                ? companyData.quickLinks
                : [
                    { name: 'Home', path: '/' },
                    { name: 'About Us', path: '/about' },
                    { name: 'Services', path: '/services' },
                    { name: 'Brands', path: '/brands' },
                    { name: 'Products', path: '/products' },
                    { name: 'Projects', path: '/projects' },
                    { name: 'Contact', path: '/contact' },
                    { name: 'Admin Portal', path: '/admin/login' }
                  ]
              )
                .filter((item) => item.isActive !== false)
                .map((item) => (
                  <li key={item.name || item.path}>
                    <Link
                      to={item.path || '/'}
                      className="text-slate-300 hover:text-brand-orange transition-colors"
                    >
                      {item.name || item.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
      );
    }

    if (key === 'brands') {
      return (
          <div key="brands" className={colSpanFor('brands')}>
            <h3 className="font-heading text-xs font-bold text-white uppercase tracking-wider mb-4">
              Our Brands
            </h3>
            <ul className="space-y-2.5 text-xs">
              {(brandsData && brandsData.length > 0
                ? brandsData
                : [
                    { id: 'grundfos', name: 'GRUNDFOS' },
                    { id: 'koel', name: 'KOEL Electric' },
                    { id: 'ventura', name: 'Ventura' },
                    { id: 'spark-3x', name: 'SPARK-3X' },
                    { id: 'racold', name: 'Racold' },
                    { id: 'v-guard', name: 'V-Guard' },
                    { id: 'wisy', name: 'WISY' },
                    { id: 'sinicon', name: 'SINICON' },
                    { id: '3m', name: '3M' }
                  ]
              ).map((brand) => {
                const upper = (brand.name || '').trim().toUpperCase();
                const displayName =
                  upper === 'KOEL'
                    ? 'KOEL Electric'
                    : upper === 'V-GUARD'
                      ? 'V-Guard'
                      : brand.name;
                return (
                  <li key={brand.id || brand.name}>
                    <Link
                      to={`/products?brand=${encodeURIComponent(brand.name)}`}
                      className="text-slate-300 hover:text-brand-orange transition-colors inline-block"
                    >
                      {displayName}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
      );
    }

    if (key === 'contact') {
      return (
          <div key="contact" className={`${colSpanFor('contact')} space-y-3.5 text-xs`}>
            <h3 className="font-heading text-xs font-bold text-white uppercase tracking-wider mb-4">
              Contact Information
            </h3>

            <div className="flex items-start space-x-2.5">
              <MapPin className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                {companyData.officeAddress?.doorNo ? (
                  <>
                    <p className="text-white font-medium">
                      {companyData.officeAddress.doorNo}, {companyData.officeAddress.street}
                    </p>
                    <p className="text-slate-300">
                      {companyData.officeAddress.landmark}, {companyData.officeAddress.area},
                    </p>
                    <p className="text-slate-300">
                      {companyData.officeAddress.city} - {companyData.officeAddress.pincode}, {companyData.officeAddress.state}.
                    </p>
                  </>
                ) : (
                  <p className="text-slate-300">{companyData.address || 'Salem, Tamil Nadu'}</p>
                )}
                {companyData.googleMaps?.directionsUrl && (
                  <a
                    href={companyData.googleMaps.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-brand-bright hover:text-white mt-1.5 font-medium transition-colors"
                  >
                    <span>Google Maps</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {(companyData.primaryPhone || companyData.secondaryPhone) && (
              <div className="flex items-start space-x-2.5 pt-1">
                <Phone className="w-4 h-4 text-brand-bright shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  {companyData.primaryPhone && (
                    <a href={`tel:${companyData.primaryPhone}`} className="text-white hover:text-brand-orange block font-medium">
                      {companyData.primaryPhone}
                    </a>
                  )}
                  {companyData.secondaryPhone && (
                    <a href={`tel:${companyData.secondaryPhone}`} className="text-slate-300 hover:text-brand-orange block">
                      {companyData.secondaryPhone}
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center space-x-2.5">
              <Mail className="w-4 h-4 text-brand-bright shrink-0" />
              <a href={`mailto:${companyData.email}`} className="text-slate-300 hover:text-white transition-colors">
                {companyData.email}
              </a>
            </div>

            <div className="flex items-center space-x-2.5">
              <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              <a
                href={`https://wa.me/${(companyData.whatsappNumber || companyData.whatsapp?.number || '').replace(/\D/g, '')}?text=${encodeURIComponent(companyData.whatsapp?.defaultMessage || 'Hello True Power Solutions, I would like to enquire about water pumps and services.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                WhatsApp Support
              </a>
            </div>
            {Object.entries(companyData.socialLinks || {}).some(([, url]) => /^https?:\/\//i.test(url || '')) && (
              <div className="flex flex-wrap gap-3 pt-1">
                {Object.entries(companyData.socialLinks || {})
                  .filter(([, url]) => /^https?:\/\//i.test(url || ''))
                  .map(([network, url]) => (
                    <a
                      key={network}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="capitalize text-brand-bright hover:text-white transition-colors"
                    >
                      {network}
                    </a>
                  ))}
              </div>
            )}
          </div>
      );
    }

    return null;
  };

  return (
    <footer className="relative bg-brand-navy text-slate-300 pt-16 pb-8 overflow-hidden border-t border-brand-blue/20">
      <EngineeringBackground variant="footer" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {orderedVisibleKeys.length > 0 && (
          <div className={`grid ${gridColsClass} gap-10 pb-12 border-b border-white/10`}>
            {orderedVisibleKeys.map((key) => renderSection(key))}
          </div>
        )}

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-400 gap-2">
          <p>{(companyData.copyrightText || `© ${currentYear} ${companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}. All rights reserved.`).replace(/\s*[—–]\s*/g, ' - ')}</p>
          <p>{(companyData.footerTagline || 'Authorised Channel Partner - Salem, Tamil Nadu, India').replace(/\s*[—–]\s*/g, ' - ')}</p>
        </div>
      </div>
    </footer>
  );
}
