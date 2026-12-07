import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageSquare, ExternalLink, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import EngineeringBackground from '../components/EngineeringBackground';
import { Reveal } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { useCompany } from '../context/CompanyContext';
import CustomSelect from '../components/admin/CustomSelect';

export default function Contact() {
  const { company: companyData } = useCompany();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    category: 'Pressure Pumps',
    brand: 'GRUNDFOS',
    message: ''
  });
  const [submissionToken, setSubmissionToken] = useState(
    () => `contact-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!formData.name.trim() || !formData.phone.trim()) {
      setError('Please provide your name and phone number.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitEnquiry({ ...formData, submissionToken });
      if (res.success) {
        setSuccess(true);
        setSubmissionToken(`contact-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
      } else {
        setError(res.message || 'Failed to submit enquiry. Please call us directly.');
      }
    } catch {
      setError('Something went wrong. Please call our engineer directly at 91597 87878.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappMessage = 'Hello True Power Solutions, I would like to enquire about water pump products and engineering services. Please contact me.';

  return (
    <div className="bg-white">
      <section className="relative py-16 bg-brand-light/70 border-b border-slate-100 overflow-hidden">
        <EngineeringBackground variant="light" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Reveal>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
              Contact True Power Solutions
            </span>
            <h1 className="mt-3 font-heading font-bold text-3xl sm:text-4xl text-brand-navy">
              Technical Sizing, Sales &amp; Service Support
            </h1>
            <p className="mt-3 text-sm sm:text-base text-brand-slate leading-relaxed">
              Visit our office in Kuranguchavadi, Salem, or contact our engineering team for quotations and on-site inspections.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Deep Navy Contact Card */}
          <Reveal x={-20} y={0} className="lg:col-span-5">
            <div className="relative bg-brand-navy text-white p-8 rounded-3xl shadow-xl space-y-5 overflow-hidden">
              <EngineeringBackground variant="navy" />

              <div className="relative z-10 space-y-5">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-orange block">
                    Authorised Channel Partner
                  </span>
                  <h2 className="mt-1 font-heading font-bold text-2xl text-white">
                    {companyData.name || companyData.companyName || 'TRUE POWER SOLUTIONS'}
                  </h2>
                </div>

                <div className="p-4 bg-white/[0.06] rounded-2xl border border-white/10 text-xs">
                  <span className="text-brand-orange font-semibold block text-[10px] uppercase tracking-wider">
                    Contact Person
                  </span>
                  <span className="text-white font-bold text-sm mt-0.5 block">{companyData.proprietor}</span>
                  <span className="text-slate-300 text-[11px]">Chief Engineering Consultant</span>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                    <div className="text-slate-200 leading-relaxed">
                      <span className="font-semibold block text-white mb-0.5">Office Address</span>
                      {companyData.officeAddress?.doorNo ? (
                        <>
                          {companyData.officeAddress.doorNo}, {companyData.officeAddress.street},<br />
                          {companyData.officeAddress.landmark},<br />
                          {companyData.officeAddress.area}, {companyData.officeAddress.city} – {companyData.officeAddress.pincode},<br />
                          {companyData.officeAddress.state}, {companyData.officeAddress.country}.
                        </>
                      ) : (
                        companyData.address || 'Salem, Tamil Nadu'
                      )}
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Phone className="w-4 h-4 text-brand-bright shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="font-semibold block text-white">Phone Numbers</span>
                      {companyData.primaryPhone && (
                        <a href={`tel:${companyData.primaryPhone}`} className="text-slate-200 hover:text-brand-orange block">
                          +91 {companyData.phoneNumbers?.[0]?.display || companyData.primaryPhone}
                        </a>
                      )}
                      {companyData.secondaryPhone && (
                        <a href={`tel:${companyData.secondaryPhone}`} className="text-slate-200 hover:text-brand-orange block">
                          +91 {companyData.phoneNumbers?.[1]?.display || companyData.secondaryPhone}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Mail className="w-4 h-4 text-brand-bright shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-white">Email</span>
                      <a href={`mailto:${companyData.email}`} className="text-slate-200 hover:text-white underline">
                        {companyData.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-white">Business Hours</span>
                      <span className="text-slate-300">{companyData.businessHours}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex gap-3">
                  <a
                    href={`tel:${companyData.primaryPhone}`}
                    className="flex-1 py-3 px-4 rounded-full bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-xs text-center shadow-brand-orange transition-all"
                  >
                    Call Now
                  </a>
                  <a
                    href={`https://wa.me/${companyData.whatsapp.number}?text=${encodeURIComponent(whatsappMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs text-center transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Form & Map */}
          <Reveal x={20} y={0} delay={0.1} className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card">
              <div className="mb-6">
                <span className="text-[11px] font-semibold text-brand-orange uppercase tracking-[0.16em]">
                  Send an Enquiry
                </span>
                <h3 className="font-heading font-bold text-2xl text-brand-navy mt-1">
                  Request Technical Guidance or Quotation
                </h3>
              </div>

              {success ? (
                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-7 h-7" />
                  </div>
                  <h4 className="font-heading font-bold text-lg text-brand-navy">Message Received</h4>
                  <p className="text-xs text-brand-slate max-w-sm mx-auto">
                    Thank you for contacting TRUE POWER SOLUTIONS. Our technical engineer will call you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSuccess(false)}
                    className="px-5 py-2.5 bg-brand-navy text-white text-xs font-semibold rounded-full hover:bg-brand-blue"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  {error && (
                    <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center space-x-2 border border-red-200">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-brand-dark mb-1.5">Your Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Senthil Kumar"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-brand-dark mb-1.5">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 98421 XXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-brand-dark mb-1.5">Email Address</label>
                      <input
                        type="email"
                        placeholder="e.g. name@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-brand-dark mb-1.5">Product Category</label>
                      <CustomSelect
                        searchable={false}
                        value={formData.category}
                        onChange={(val) => setFormData({ ...formData, category: val })}
                        options={[
                          'Pressure Pumps',
                          'Water Pumps',
                          'Pumps & Motors',
                          'Heat Pumps',
                          'Solar Water Heaters',
                          'Water Heaters',
                          'Pump Controllers',
                          'Rainwater Filters',
                          'Water Softeners'
                        ]}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-brand-dark mb-1.5">Subject</label>
                    <input
                      type="text"
                      placeholder="e.g. Pressure Pump Sizing for Residence"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-brand-dark mb-1.5">Message / Project Details</label>
                    <textarea
                      rows={4}
                      placeholder="Share your requirements, floor count, water source, or servicing issue..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 rounded-full bg-brand-navy hover:bg-brand-blue text-white font-semibold text-xs shadow-brand flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting Enquiry...' : 'Submit Technical Enquiry'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Google Maps */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-bold text-base text-brand-navy">Office Location Map</h3>
                  <p className="text-xs text-brand-slate">Kuranguchavadi, Omalur Main Road, Salem</p>
                </div>
                <a
                  href={companyData.googleMaps.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-xs font-semibold text-brand-blue hover:text-brand-orange transition-colors"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="h-64 w-full rounded-2xl overflow-hidden border border-slate-200">
                {companyData.googleMaps?.embedUrl ? (
                  <iframe
                    title="True Power Solutions Office Location"
                    src={companyData.googleMaps.embedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-brand-slate bg-slate-50">
                    {companyData.address || 'Location map available when company address is configured.'}
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
