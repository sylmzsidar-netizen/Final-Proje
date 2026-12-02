export const DEMO_OTP = '123456';

export function normalizeContact(value: string) {
  return value.trim().toLowerCase();
}

export function isValidContact(value: string) {
  const v = normalizeContact(value);
  if (v.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  const digits = v.replace(/\D/g, '');
  return digits.length >= 10;
}

export function verifyDemoOtp(code: string) {
  return code.trim() === DEMO_OTP;
}

export function looksLikeEmail(value: string) {
  return normalizeContact(value).includes('@');
}
