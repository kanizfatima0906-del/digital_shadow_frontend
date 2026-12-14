export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin(form) {
  const errors = {};
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  if (!form.password) errors.password = 'Enter your password.';
  return errors;
}

export function validateRegistration(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  if (form.password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  } else if (!/[a-z]/i.test(form.password) || !/\d/.test(form.password)) {
    errors.password = 'Include at least one letter and one number.';
  }
  return errors;
}

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: 'bg-slate-200' };

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-z0-9]/i.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-brand-500' };
  return { score: 4, label: 'Strong', color: 'bg-mint-500' };
}

export function authErrorMessage(error, fallback) {
  if (!error.response) return 'Unable to reach the server. Check your connection and try again.';
  return error.response?.data?.message || fallback;
}
