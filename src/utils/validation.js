/**
 * Shared frontend validation & API error extraction utilities.
 */

const INDIAN_MOBILE_REGEX = /^(?:\+91|91|0)?([6-9]\d{9})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateMobileNumber = (value, { required = true, label = 'mobile number' } = {}) => {
  const raw = String(value ?? '').trim();
  if (!raw) {
    return required ? `Please enter a ${label}.` : '';
  }
  if (/[a-zA-Z]/.test(raw)) {
    return 'Please enter a valid 10-digit mobile number.';
  }
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (!INDIAN_MOBILE_REGEX.test(cleaned)) {
    return 'Please enter a valid 10-digit mobile number (or +91 format).';
  }
  return '';
};

export const validateEmail = (value, { required = false, label = 'email address' } = {}) => {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) {
    return required ? `Please enter a ${label}.` : '';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
};

export const validateForm = (values, rules) => {
  const errors = {};
  for (const [field, validator] of Object.entries(rules)) {
    const msg = validator(values[field], values);
    if (msg) errors[field] = msg;
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    firstError: Object.values(errors)[0] || ''
  };
};

export const extractApiError = (err, fallback = 'Failed to save the record. Please try again.') => {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (!err.response && err.request) {
    return 'Unable to connect to the server. Please check your connection.';
  }
  const status = err.response?.status;
  const msg = err.response?.data?.message;
  if (status === 403) return msg || 'You do not have permission to perform this action.';
  if (status === 404) return msg || 'The requested record could not be found.';
  if (msg && !/BSONError|Cast to ObjectId|MongoServerError|E11000/i.test(msg)) {
    return msg;
  }
  if (/E11000/i.test(msg || '')) {
    return 'This mobile number or email address is already registered.';
  }
  return fallback;
};
