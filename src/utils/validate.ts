import { HttpError } from './errors';

export function toId(value: unknown, name: string): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }
  return n;
}

export function toText(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new HttpError(400, 'text is required');
  }
  if (value.length > 2000) {
    throw new HttpError(400, 'text is too long');
  }
  return value.trim();
}

export function toMessageId(value: unknown): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new HttpError(400, 'messageId is required');
  }
  return value;
}

export function toLimit(value: unknown): number {
  if (value === undefined) return 50;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    throw new HttpError(400, 'limit must be a positive integer');
  }
  return Math.min(n, 100);
}
