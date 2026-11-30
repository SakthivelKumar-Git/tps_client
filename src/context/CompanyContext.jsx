import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

const EMPTY_COMPANY = {
  name: '',
  companyName: '',
  proprietor: '',
  email: '',
  primaryPhone: '',
  secondaryPhone: '',
  whatsappNumber: '',
  whatsapp: { number: '', defaultMessage: '' },
  phoneNumbers: [
    { display: '', raw: '' },
    { display: '', raw: '' }
  ],
  officeAddress: {
    doorNo: '',
    street: '',
    landmark: '',
    area: '',
    city: '',
    pincode: '',
    state: '',
    country: '',
    formatted: ''
  },
  address: '',
  businessHours: '',
  googleMaps: { embedUrl: '', directionsUrl: '' },
  highlights: [],
  whyChooseUs: []
};

const CompanyContext = createContext({
  company: EMPTY_COMPANY,
  brands: [],
  loading: true,
  error: '',
  refresh: () => {}
});

export const useCompany = () => useContext(CompanyContext);

export function CompanyProvider({ children }) {
  const [company, setCompany] = useState(EMPTY_COMPANY);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [comp, brandList] = await Promise.all([api.getCompany(), api.getBrands()]);
      if (comp) {
        const primaryPhone = comp.primaryPhone || '';
        const secondaryPhone = comp.secondaryPhone || '';
        const formattedAddress = comp.address || comp.officeAddress?.formatted || '';
        const mapsUrl =
          comp.googleMaps?.directionsUrl ||
          (formattedAddress
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formattedAddress)}`
            : '');
        const embedUrl =
          comp.googleMaps?.embedUrl ||
          (formattedAddress
            ? `https://maps.google.com/maps?q=${encodeURIComponent(formattedAddress)}&output=embed`
            : '');

        setCompany({
          ...EMPTY_COMPANY,
          ...comp,
          name: comp.companyName || comp.name || '',
          primaryPhone,
          secondaryPhone,
          address: formattedAddress,
          phoneNumbers:
            Array.isArray(comp.phoneNumbers) && comp.phoneNumbers.length > 0
              ? comp.phoneNumbers
              : [
                  { display: primaryPhone, raw: primaryPhone },
                  { display: secondaryPhone, raw: secondaryPhone }
                ],
          officeAddress: {
            ...EMPTY_COMPANY.officeAddress,
            ...(comp.officeAddress || {}),
            formatted: formattedAddress
          },
          googleMaps: {
            embedUrl,
            directionsUrl: mapsUrl
          },
          whatsapp: {
            number: comp.whatsappNumber || comp.whatsapp?.number || '',
            defaultMessage:
              comp.whatsapp?.defaultMessage ||
              'Hello True Power Solutions, I would like to enquire about water pumps and services.'
          },
          whyChooseUs: Array.isArray(comp.whyChooseUs) ? comp.whyChooseUs : []
        });
      }
      if (Array.isArray(brandList)) setBrands(brandList);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Unable to load company profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    window.addEventListener('website-content-updated', load);
    const onStorage = (e) => {
      if (e.key === 'tps_website_updated_at') load();
    };
    window.addEventListener('storage', onStorage);
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);

    let bc = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('tps_website_sync');
      bc.onmessage = () => load();
    }

    return () => {
      window.removeEventListener('website-content-updated', load);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      if (bc) bc.close();
    };
  }, [load]);

  return (
    <CompanyContext.Provider value={{ company, brands, loading, error, refresh: load }}>
      {children}
    </CompanyContext.Provider>
  );
}
