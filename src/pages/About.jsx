import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { useCompany } from '../context/CompanyContext';

export default function About() {
  const { company: companyData, brands: brandsData } = useCompany();
  return (
    <div className="bg-white">
      {/* Header */}
      <section className="relative py-16 lg:py-20 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Authorised Channel Partner · Salem, Tamil Nadu
            </span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-brand-navy">
              Reliable Water Solutions. Powerful Performance.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-brand-slate leading-relaxed max-w-2xl mx-auto">
              TRUE POWER SOLUTIONS combines technical engineering expertise with genuine products from leading global water technology brands.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Main Story (Opposite-side reveals) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal x={-24} y={0} duration={0.65} className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden bg-brand-light border border-slate-200/70 p-8 shadow-minimal">
              <img
                src="/assets/images/booster-pump-ref.png"
                alt="True Power Solutions Engineering Equipment"
                className="w-full h-80 object-contain"
              />
              <div className="mt-4 pt-4 border-t border-slate-200/70 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-orange block">
                    Proprietor &amp; Consultant
                  </span>
                  <span className="font-heading font-bold text-sm text-brand-navy">
                    {companyData.proprietor}
                  </span>
                </div>
                <span className="text-brand-slate">B.E. Technical Leadership</span>
              </div>
            </div>
          </Reveal>

          <Reveal x={24} y={0} duration={0.65} delay={0.1} className="lg:col-span-6 space-y-5">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-brand-navy">
              Engineering Integrity &amp; Customer Trust
            </h2>
            <p className="text-sm text-brand-dark/90 leading-relaxed">
              TRUE POWER SOLUTIONS provides professional water pump and water management solutions, supporting customers with quality products, technical guidance, installation, servicing and maintenance.
            </p>
            <p className="text-sm text-brand-slate leading-relaxed">
              As an authorised channel partner for leading brands, we deliver reliable products and dependable technical support for residential, commercial and industrial applications across Salem and Tamil Nadu.
            </p>

            <div className="space-y-3 pt-2 text-xs text-brand-dark">
              <div className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                <span><strong>Authorised Factory Channels:</strong> 100% genuine equipment sourced directly with authentic OEM warranties.</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                <span><strong>Engineering-First Sizing:</strong> Accurate head loss, flow rate, and electrical load calculations prior to installation.</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <span><strong>Dedicated Local Service Team:</strong> Rapid on-site response across Salem for installations, repairs, and AMCs.</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Authorised Brands */}
      <section className="py-16 bg-brand-light/70 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">
              Authorised Representation
            </span>
            <h2 className="mt-2 font-heading font-bold text-2xl sm:text-3xl text-brand-navy">
              Representing Industry Pioneers
            </h2>
          </Reveal>

          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {brandsData.map((brand) => (
              <StaggerItem key={brand.id}>
                <div className="bg-white p-5 rounded-2xl border border-slate-200/75 text-center flex flex-col justify-between h-full hover:shadow-card-hover transition-all">
                  <div className="h-12 flex items-center justify-center mb-3">
                    <img src={brand.logoUrl} alt={brand.name} className="max-h-full max-w-[85%] object-contain" />
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <span className="font-heading font-semibold text-xs text-brand-navy block">{brand.name}</span>
                    <span className="text-[11px] text-brand-slate">{brand.category}</span>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 4-Step Workflow */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
            Engineering Process
          </span>
          <h2 className="mt-2 font-heading font-bold text-2xl sm:text-3xl text-brand-navy">
            Our 4-Step Technical Workflow
          </h2>
        </Reveal>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Site Assessment & Sizing', desc: 'Inspection of plumbing elevations, fixture counts, raw water TDS, and pipe diameters.' },
            { step: '02', title: 'Brand Selection', desc: 'Selecting the optimal Grundfos, KOEL, Racold, or 3M model matching exact duty requirements.' },
            { step: '03', title: 'Precision Installation', desc: 'Anti-vibration base plates, bypass manifold loops, safety valves, and surge protection.' },
            { step: '04', title: 'Testing & AMC Support', desc: 'Pressure testing, flow verification, user handover, and scheduled preventive care.' }
          ].map((item) => (
            <StaggerItem key={item.step}>
              <div className="bg-white p-6 rounded-2xl border border-slate-200/75 shadow-card h-full">
                <span className="text-2xl font-bold text-brand-blue/25 font-heading block mb-3">{item.step}</span>
                <h3 className="font-heading font-bold text-base text-brand-navy">{item.title}</h3>
                <p className="mt-2 text-xs text-brand-slate leading-relaxed">{item.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* CTA */}
      <section className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="relative bg-brand-navy text-white rounded-3xl p-8 sm:p-12 overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <EngineeringBackground variant="navy" />
          <div className="relative z-10">
            <h3 className="font-heading font-bold text-xl sm:text-2xl text-white">
              Looking for Expert Technical Guidance in Salem?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Contact {companyData.proprietor} directly for pump sizing, commercial projects, or service queries.
            </p>
          </div>
          <div className="relative z-10 flex items-center space-x-3 shrink-0">
            <a
              href={`tel:${companyData.primaryPhone}`}
              className="px-5 py-3 rounded-full bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-xs shadow-brand-orange transition-all"
            >
              Call {companyData.primaryPhone || '+91 91597 87878'}
            </a>
            <Link
              to="/contact"
              className="group inline-flex items-center space-x-1.5 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
