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

  return (
    <footer className="relative bg-brand-navy text-slate-300 pt-16 pb-8 overflow-hidden border-t border-brand-blue/20">
      <EngineeringBackground variant="footer" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Company Profile & Transparent Logo */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block focus:outline-none">
              <img
                src={apiAssetUrl(companyData.logoUrl) || '/assets/images/tps-logo.png'}
                alt={companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}
                className="h-12 w-auto object-contain drop-shadow-md"
              />
              <span className="mt-2 block font-heading text-sm font-bold text-white">
                {companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}
              </span>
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

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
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

          {/* Column 3: Authorised Brands */}
          <div className="lg:col-span-2">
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

          {/* Column 4: Contact Information */}
          <div className="lg:col-span-4 space-y-3.5 text-xs">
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
                      {companyData.officeAddress.city} – {companyData.officeAddress.pincode}, {companyData.officeAddress.state}.
                    </p>
                  </>
                ) : (
                  <p className="text-slate-300">{companyData.address || '—'}</p>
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
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-400 gap-2">
          <p>{companyData.copyrightText || `© ${currentYear} ${companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}. All rights reserved.`}</p>
          <p>{companyData.footerTagline || 'Authorised Channel Partner · Salem, Tamil Nadu, India'}</p>
        </div>
      </div>
    </footer>
  );
}
