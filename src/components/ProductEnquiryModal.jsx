import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle, AlertCircle, Phone, MessageSquare } from 'lucide-react';
import { api } from '../services/api';
import { useCompany } from '../context/CompanyContext';

export default function ProductEnquiryModal({ product, isOpen, onClose }) {
  const { company: companyData } = useCompany();
  const [submissionToken, setSubmissionToken] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: product ? `I am interested in ${product.name} (${product.brand} - ${product.category}). Please share formal quotation, warranty details, and site visit schedule.` : '',
    category: product?.category || 'General Enquiry',
    brand: product?.brand || 'General'
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSuccess(false);
      setError('');
      setSubmissionToken(`enq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
      setFormData((prev) => ({
        ...prev,
        message: product
          ? `I am interested in ${product.name} (${product.brand} - ${product.category}). Please share formal quotation, warranty details, and site visit schedule.`
          : '',
        category: product?.category || 'General Enquiry',
        brand: product?.brand || 'General'
      }));
    }
  }, [isOpen, product]);

  if (!isOpen) return null;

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
      const res = await api.submitEnquiry({
        ...formData,
        product: product?.name || '',
        subject: `Enquiry: ${product?.name || formData.category}`,
        submissionToken
      });
      if (res.success) {
        setSuccess(true);
      } else {
        setError(res.message || 'Unable to submit enquiry. Please call us directly.');
      }
    } catch (err) {
      setError('Something went wrong. Please reach our technical engineer at 91597 87878.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectMsg = `Hello True Power Solutions, I am interested in ${product?.name || 'water pump products'}. Please share technical catalog and pricing.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h3 className="font-heading font-bold text-xl text-brand-navy">
              Enquiry Submitted Successfully!
            </h3>
            <p className="text-sm text-slate-600 max-w-sm mx-auto">
              Thank you for contacting <strong>TRUE POWER SOLUTIONS</strong>. Our technical engineering team will review your requirement and reach out shortly.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-brand-blue transition-colors"
              >
                Close Window
              </button>
              <a
                href={`https://wa.me/${companyData.whatsapp.number}?text=${encodeURIComponent(whatsappDirectMsg)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors shadow"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Quick WhatsApp Follow-up</span>
              </a>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-brand-orange bg-orange-50 px-2.5 py-1 rounded">
                Product Enquiry
              </span>
              <h3 className="font-heading font-bold text-xl text-brand-navy mt-1.5">
                {product ? product.name : 'Request Product Quotation'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Authorised channel pricing and technical sizing consultation for Salem &amp; Tamil Nadu.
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
                <label className="block font-semibold text-slate-700 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senthil Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 98421 XXXXX"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. senthil@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Requirement / Questions</label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs shadow-brand-orange flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
                </button>

                <a
                  href={`tel:${companyData.primaryPhone}`}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-navy font-semibold text-xs flex items-center space-x-1 border border-slate-200 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Call 91597 87878</span>
                </a>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
