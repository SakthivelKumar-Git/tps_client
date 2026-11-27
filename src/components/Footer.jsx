import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowUpRight, MessageSquare } from 'lucide-react';
import EngineeringBackground from './EngineeringBackground';
import { useCompany } from '../context/CompanyContext';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { company: companyData, brands: brandsData } = useCompany();

  return (
    <footer className="relative bg-brand-navy text-slate-300 pt-16 pb-8 overflow-hidden border-t border-brand-blue/20">
      <EngineeringBackground variant="footer" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Company Profile & Transparent Logo */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block focus:outline-none">
              <img
                src="/assets/images/tps-logo.png"
                alt="TRUE POWER SOLUTIONS"
                className="h-12 w-auto object-contain drop-shadow-md"
              />
            </Link>

            <p className="text-xs text-slate-300/90 leading-relaxed max-w-sm">
              Authorised channel partner and technical service provider for leading water pump, pressure booster, electric motor, heat pump, water heater, rainwater filtration, and water softener brands in Salem, Tamil Nadu.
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
              {[
                { name: 'Home', path: '/' },
                { name: 'About Us', path: '/about' },
                { name: 'Services', path: '/services' },
                { name: 'Brands', path: '/brands' },
                { name: 'Products', path: '/products' },
                { name: 'Projects', path: '/projects' },
                { name: 'Contact', path: '/contact' },
                { name: 'Admin Portal', path: '/admin/login' },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="text-slate-300 hover:text-brand-orange transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Authorised Brands */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-xs font-bold text-white uppercase tracking-wider mb-4">
              Our Brands
            </h3>
            <ul className="grid grid-cols-1 gap-2 text-xs">
              {brandsData.map((brand) => (
                <li key={brand.id}>
                  <Link
                    to={`/products?brand=${encodeURIComponent(brand.name)}`}
                    className="flex items-center justify-between text-slate-300 hover:text-white transition-colors group"
                  >
                    <span className="group-hover:text-brand-orange transition-colors">{brand.name}</span>
                    <span className="text-[11px] text-slate-400">{brand.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Information */}
          <div className="lg:col-span-3 space-y-3.5 text-xs">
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

            <div className="flex items-start space-x-2.5 pt-1">
              <Phone className="w-4 h-4 text-brand-bright shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <a href={`tel:${companyData.primaryPhone}`} className="text-white hover:text-brand-orange block font-medium">
                  +91 91597 87878
                </a>
                <a href={`tel:${companyData.secondaryPhone}`} className="text-slate-300 hover:text-brand-orange block">
                  +91 94866 66645
                </a>
              </div>
            </div>

            <div className="flex items-center space-x-2.5">
              <Mail className="w-4 h-4 text-brand-bright shrink-0" />
              <a href={`mailto:${companyData.email}`} className="text-slate-300 hover:text-white transition-colors">
                {companyData.email}
              </a>
            </div>

            <div className="flex items-center space-x-2.5">
              <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              <a
                href={`https://wa.me/${companyData.whatsapp.number}?text=${encodeURIComponent(companyData.whatsapp.defaultMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                WhatsApp Support
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-400 gap-2">
          <p>© {currentYear} TRUE POWER SOLUTIONS. All rights reserved.</p>
          <p>Authorised Channel Partner · Salem, Tamil Nadu, India</p>
        </div>
      </div>
    </footer>
  );
}
