import React, { useState } from 'react';
import { X, Wrench, CheckCircle, AlertCircle, Phone, Calendar } from 'lucide-react';
import { api } from '../services/api';
import { companyData } from '../data/companyData';
import { brandsData } from '../data/brandsData';

export default function ServiceBookingModal({ service, isOpen, onClose }) {
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    serviceRequired: service?.title || 'Pressure Pump Installation',
    brand: service?.brandsHandled?.[0] || 'GRUNDFOS',
    productModel: '',
    location: '',
    problemDescription: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerName.trim() || !formData.phone.trim() || !formData.serviceRequired) {
      setError('Name, Phone Number, and Service Required are mandatory.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.bookService(formData);
      if (res.success) {
        setSuccess(true);
      } else {
        setError(res.message || 'Unable to book service. Please call our hotline directly.');
      }
    } catch (err) {
      setError('Technical error registering service. Please call 91597 87878 directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-blue-100 text-brand-blue rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h3 className="font-heading font-bold text-xl text-brand-navy">
              Service Request Registered!
            </h3>
            <p className="text-sm text-slate-600 max-w-sm mx-auto">
              Our service engineering team will contact you at <strong>{formData.phone}</strong> to confirm the technician inspection schedule.
            </p>
            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 border border-slate-200 inline-block text-left">
              <div><strong>Service:</strong> {formData.serviceRequired}</div>
              <div><strong>Brand:</strong> {formData.brand}</div>
              <div><strong>Location:</strong> {formData.location || 'Salem'}</div>
            </div>
            <div className="pt-2">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-brand-blue transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-brand-blue bg-blue-50 px-2.5 py-1 rounded">
                Technical Service Booking
              </span>
              <h3 className="font-heading font-bold text-xl text-brand-navy mt-1.5 flex items-center space-x-2">
                <Wrench className="w-5 h-5 text-brand-orange" />
                <span>{service ? service.title : 'Book Technical Service'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Professional engineering service &amp; repairs by certified technicians across Salem.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs flex items-center space-x-2 border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer / Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Murugesan / Textile Mill"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 91597 XXXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. contact@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Equipment Brand</label>
                  <select
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue bg-white"
                  >
                    {brandsData.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                    <option value="Other">Other Brand</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Product Model / HP</label>
                  <input
                    type="text"
                    placeholder="e.g. SCALA2 / 2HP Monobloc"
                    value={formData.productModel}
                    onChange={(e) => setFormData({ ...formData, productModel: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Installation Location / Address</label>
                <input
                  type="text"
                  placeholder="e.g. Fairlands / Swarnapuri / Omalur Road, Salem"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Describe Problem / Service Required</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Low pressure, motor humming, leak near seal, new booster installation..."
                  value={formData.problemDescription}
                  onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-brand-navy hover:bg-brand-blue text-white font-bold text-xs shadow-brand flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Registering Booking...' : 'Confirm Service Booking'}</span>
                </button>

                <a
                  href={`tel:${companyData.secondaryPhone}`}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-navy font-semibold text-xs flex items-center space-x-1 border border-slate-200"
                >
                  <Phone className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Call 94866 66645</span>
                </a>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
