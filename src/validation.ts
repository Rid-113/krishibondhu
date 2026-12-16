export type AuthIdentity =
  | { type: 'email'; value: string }
  | { type: 'phone'; value: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value: string) {
  const email = value.trim();
  return EMAIL_PATTERN.test(email) ? email.toLowerCase() : null;
}

export function normalizeAuthIdentity(value: string): AuthIdentity | null {
  const email = normalizeEmail(value);
  if (email) return { type: 'email', value: email };

  const phone = value.trim().replace(/[\s()-]/g, '');
  if (/^01[3-9]\d{8}$/.test(phone)) {
    return { type: 'phone', value: `+88${phone}` };
  }
  if (/^\+?8801[3-9]\d{8}$/.test(phone)) {
    return { type: 'phone', value: phone.startsWith('+') ? phone : `+${phone}` };
  }
  return null;
}

export function checkPasswordStrength(password: string) {
  const rules = {
    minLength: password.length >= 8,
    maxLength: password.length <= 72,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    special: /[^A-Za-z0-9\s]/.test(password),
  };
  return { ...rules, valid: Object.values(rules).every(Boolean) };
}
