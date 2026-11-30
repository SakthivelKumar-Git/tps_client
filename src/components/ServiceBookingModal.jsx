import React, { useState, useEffect } from 'react';
import { X, Wrench, CheckCircle, AlertCircle, Phone, Calendar, Upload } from 'lucide-react';
import { api } from '../services/api';
import { useCompany } from '../context/CompanyContext';
import CustomSelect from './admin/CustomSelect';
import { validateMobileNumber, validateEmail, extractApiError } from '../utils/validation';

const DEFAULT_TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM'
];

export default function ServiceBookingModal({ service, isOpen, onClose }) {
  const { company: companyData, brands: contextBrands } = useCompany();
  const [dropdowns, setDropdowns] = useState({ brands: [], serviceCategories: [], serviceTypes: [], timeSlots: DEFAULT_TIME_SLOTS });
  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [submissionToken, setSubmissionToken] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [createdRecord, setCreatedRecord] = useState(null);

  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    altPhone: '',
    serviceAddress: '',
    city: 'Salem',
    pincode: '',
    brand: service?.brandsHandled?.[0] || 'GRUNDFOS',
    productCategory: 'Pressure Pump Service',
    productModel: '',
    serviceType: service?.title || 'Pressure Pump Installation',
    problemDescription: '',
    preferredDate: '',
    preferredTimeSlot: '09:00 AM - 11:00 AM',
    additionalNotes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSuccess(false);
      setError('');
      setCreatedRecord(null);
      setImageFile(null);
      setSubmissionToken(`web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
      setFormData((prev) => ({
        ...prev,
        serviceType: service?.title || prev.serviceType || 'Pressure Pump Installation',
        productCategory: service?.category || prev.productCategory,
        brand: service?.brandsHandled?.[0] || prev.brand || 'GRUNDFOS'
      }));
      setDropdownLoading(true);
      api.getMasterDropdowns().then((d) => {
        if (d) setDropdowns(d);
      }).catch(() => {}).finally(() => setDropdownLoading(false));
    }
  }, [isOpen, service]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!formData.customerName.trim() || !formData.phone.trim() || !formData.serviceType) {
      setError('Customer Name, Mobile Number, and Service Type are mandatory.');
      return;
    }
    const phoneErr = validateMobileNumber(formData.phone, { required: true, label: 'mobile number' });
    if (phoneErr) return setError(phoneErr);
    if (formData.altPhone && formData.altPhone.trim()) {
      const altErr = validateMobileNumber(formData.altPhone, { required: false, label: 'alternative mobile number' });
      if (altErr) return setError(altErr);
    }
    const emailErr = validateEmail(formData.email, { required: false });
    if (emailErr) return setError(emailErr);

    setError('');
    setSubmitting(true);
    try {
      let payload;
      if (imageFile) {
        const fd = new FormData();
        Object.entries(formData).forEach(([k, v]) => fd.append(k, v ?? ''));
        fd.append('submissionToken', submissionToken);
        fd.append('productImage', imageFile);
        payload = fd;
      } else {
        payload = { ...formData, submissionToken };
      }

      const res = await api.bookService(payload);
      if (res.success) {
        setCreatedRecord(res.data);
        setSuccess(true);
      } else {
        setError(res.message || 'Unable to book service. Please call our hotline directly.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Technical error registering service. Please call 91597 87878 directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const brandList = dropdowns.brands?.length ? dropdowns.brands : contextBrands;
  const categoryList = dropdowns.serviceCategories?.length
    ? dropdowns.serviceCategories.map((c) => c.name)
    : [];
  const slotList = dropdowns.timeSlots?.length ? dropdowns.timeSlots : DEFAULT_TIME_SLOTS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative overflow-hidden max-h-[92vh] overflow-y-auto">
        <button
          type="button"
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
            {createdRecord?.enquiryId && (
              <div className="inline-block px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-brand-blue">
                Reference ID: {createdRecord.enquiryId}
              </div>
            )}
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Our service engineering team will contact you at <strong>{formData.phone}</strong> to confirm the technician inspection schedule.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-600 border border-slate-200 inline-block text-left space-y-1">
              <div><strong>Service Type:</strong> {formData.serviceType}</div>
              <div><strong>Category:</strong> {formData.productCategory}</div>
              <div><strong>Brand:</strong> {formData.brand}</div>
              <div><strong>Location:</strong> {formData.serviceAddress || formData.city}</div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-bold hover:bg-brand-blue transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-5 pr-8">
              <span className="text-[10px] font-bold tracking-wider uppercase text-brand-blue bg-blue-50 px-2.5 py-1 rounded">
                Technical Service Booking
              </span>
              <h3 className="font-heading font-bold text-xl text-brand-navy mt-1.5 flex items-center space-x-2">
                <Wrench className="w-5 h-5 text-brand-orange" />
                <span>{service ? service.title : 'Book Technical Service'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Certified installation, diagnostics, and repairs across Salem &amp; Tamil Nadu.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs flex items-center space-x-2 border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 91597 87878"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. contact@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Alternative Phone</label>
                  <input
                    type="tel"
                    placeholder="Optional secondary number"
                    value={formData.altPhone}
                    onChange={(e) => setFormData({ ...formData, altPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div>
                  <label className="block font-semibold text-slate-700 mb-1">Service Address / Location *</label>
                <input
                  type="text"
                    required
                  placeholder="Door No, Street, Landmark"
                  value={formData.serviceAddress}
                  onChange={(e) => setFormData({ ...formData, serviceAddress: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">PIN Code</label>
                  <input
                    type="text"
                    placeholder="e.g. 636004"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Brand</label>
                  <CustomSelect
                    loading={dropdownLoading}
                    value={formData.brand}
                    onChange={(val) => setFormData({ ...formData, brand: val })}
                    options={[...brandList.map((b) => ({ value: b.name, label: b.name })), { value: 'Other', label: 'Other Brand' }]}
                    emptyText="No brands loaded"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Product Category</label>
                  <CustomSelect
                    loading={dropdownLoading}
                    value={formData.productCategory}
                    onChange={(val) => setFormData({ ...formData, productCategory: val })}
                    options={categoryList}
                    emptyText="No categories loaded"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Product Model / HP</label>
                  <input
                    type="text"
                    placeholder="e.g. SCALA2 / 2HP"
                    value={formData.productModel}
                    onChange={(e) => setFormData({ ...formData, productModel: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Service Type *</label>
                  <input
                    type="text"
                    required
                    value={formData.serviceType}
                    onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preferred Service Date</label>
                  <input
                    type="date"
                    value={formData.preferredDate}
                    onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preferred Time Slot</label>
                  <CustomSelect
                    searchable={false}
                    value={formData.preferredTimeSlot}
                    onChange={(val) => setFormData({ ...formData, preferredTimeSlot: val })}
                    options={slotList}
                  />
                </div>
              </div>

              <div>
                  <label className="block font-semibold text-slate-700 mb-1">Service Requirements *</label>
                <textarea
                  rows={2}
                    required
                  placeholder="e.g. Low pressure, motor humming, leak near seal, new booster installation..."
                  value={formData.problemDescription}
                  onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Product Image Upload (Optional)</label>
                  <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 text-slate-600">
                    <Upload className="w-4 h-4 text-brand-blue shrink-0" />
                    <span className="truncate">{imageFile ? imageFile.name : 'Upload photo (JPG/PNG, max 5MB)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Additional Notes</label>
                  <input
                    type="text"
                    placeholder="Gate access, water tank info..."
                    value={formData.additionalNotes}
                    onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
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
