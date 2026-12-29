/**
 * 手机号脱敏：保留前 3 位和后 4 位
 */
export function maskPhone(phone?: null | string) {
  const value = (phone ?? '').trim();
  if (!value) return '';

  const digits = value.replaceAll(/\D/g, '');
  if (digits.length === 0) return '****';
  if (digits.length >= 8) {
    return `${digits.slice(0, 3)}****${digits.slice(-4)}`;
  }
  if (digits.length >= 3) {
    return `${digits.slice(0, 1)}****${digits.slice(-1)}`;
  }
  return '****';
}
