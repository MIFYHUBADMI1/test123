import { MAX_EMAIL, MAX_NAME, MIN_PASSWORD } from './config';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export const isEmail = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= MAX_EMAIL && EMAIL_PATTERN.test(value.trim());

const PLACEHOLDER_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.test',
  'invalid',
  'localhost',
]);

/** True for RFC-reserved or obviously fake domains that can never receive mail. */
export const isDeliverableEmail = (email: string): boolean => {
  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  if (!domain) return false;
  if (PLACEHOLDER_DOMAINS.has(domain)) return false;
  return !/\.(test|invalid|example|localhost)$/.test(domain);
};

export const cleanEmail = (value: unknown): string => {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!isEmail(email)) throw new ValidationError('Enter a valid email address.');
  return email;
};

/** Collapses whitespace and strips control characters; input is always rendered escaped by React. */
export const cleanText = (value: unknown, max: number, label = 'Field'): string => {
  if (typeof value !== 'string') throw new ValidationError(`${label} is required.`);
  const text = value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) throw new ValidationError(`${label} is required.`);
  if (text.length > max) throw new ValidationError(`${label} must be ${max} characters or fewer.`);
  return text;
};

export const optionalText = (value: unknown, max: number, label = 'Field'): string | null => {
  if (value === undefined || value === null || value === '') return null;
  return cleanText(value, max, label);
};

export const cleanMultiline = (value: unknown, max: number, label = 'Description'): string => {
  if (typeof value !== 'string') throw new ValidationError(`${label} is required.`);
  const text = value
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  if (!text) throw new ValidationError(`${label} is required.`);
  if (text.length > max) throw new ValidationError(`${label} must be ${max} characters or fewer.`);
  return text;
};

export const cleanPassword = (value: unknown): string => {
  if (typeof value !== 'string' || value.length < MIN_PASSWORD) {
    throw new ValidationError(`Password must be at least ${MIN_PASSWORD} characters.`);
  }
  if (value.length > 200) throw new ValidationError('Password is too long.');
  return value;
};

export const cleanName = (value: unknown): string => cleanText(value, MAX_NAME, 'Name');

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'waitlist';

export const safeHttpUrl = (value: unknown): string | null => {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
};

export const cleanColor = (value: unknown): string => {
  const color = typeof value === 'string' ? value.trim() : '';
  return /^#[0-9a-f]{6}$/i.test(color) ? color : '#D4502E';
};

export const toBool = (value: unknown): boolean =>
  value === true || value === 'true' || value === 'on' || value === '1';


export function optionalDate(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new ValidationError('Launch date must be a valid date.');
  if (date.getFullYear() > 2100) throw new ValidationError('Launch date is too far in the future.');
  return date.toISOString();
}
