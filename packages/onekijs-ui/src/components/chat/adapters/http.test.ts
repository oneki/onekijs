import { describe, expect, it } from 'vitest';
import { parseRetryAfter, readHttpError, resolveRetryAfter } from './http';

const NOW = Date.UTC(2026, 10, 11, 8, 0, 0);

describe('parseRetryAfter', () => {
  it('reads a number of seconds', () => {
    expect(parseRetryAfter('120', NOW)).toBe(120);
    expect(parseRetryAfter(' 7 ', NOW)).toBe(7);
  });

  it('reads an HTTP date as the seconds from now, rounded up', () => {
    expect(parseRetryAfter('Wed, 11 Nov 2026 08:01:30 GMT', NOW)).toBe(90);
    expect(parseRetryAfter('Wed, 11 Nov 2026 08:00:01 GMT', NOW + 400)).toBe(1);
    expect(parseRetryAfter('Wed, 11 Nov 2026 08:00:10 GMT', NOW + 500)).toBe(10);
  });

  it('ignores a missing, invalid, negative or past value', () => {
    expect(parseRetryAfter(null, NOW)).toBeUndefined();
    expect(parseRetryAfter(undefined, NOW)).toBeUndefined();
    expect(parseRetryAfter('', NOW)).toBeUndefined();
    expect(parseRetryAfter('-5', NOW)).toBeUndefined();
    expect(parseRetryAfter('1.5', NOW)).toBeUndefined();
    expect(parseRetryAfter('soon', NOW)).toBeUndefined();
    expect(parseRetryAfter('99999999999999999999', NOW)).toBeUndefined();
    expect(parseRetryAfter('Wed, 11 Nov 2026 07:59:00 GMT', NOW)).toBeUndefined();
  });

  it('returns undefined when the delay is not greater than 0', () => {
    expect(parseRetryAfter('0', NOW)).toBeUndefined();
    expect(parseRetryAfter(' 0 ', NOW)).toBeUndefined();
    // the date is reached, or less than one second in the past (Math.ceil(-0.4) is -0)
    expect(parseRetryAfter('Wed, 11 Nov 2026 08:00:00 GMT', NOW)).toBeUndefined();
    expect(parseRetryAfter('Wed, 11 Nov 2026 08:00:00 GMT', NOW + 400)).toBeUndefined();
  });
});

describe('readHttpError', () => {
  it('adds the Retry-After header in seconds', async () => {
    const response = new Response(JSON.stringify({ message: 'Too many messages' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'Retry-After': '42' },
    });
    expect(await readHttpError(response)).toEqual({
      type: 'error',
      code: 'http-429',
      status: 429,
      message: 'Too many messages',
      retryAfter: 42,
    });
  });

  it('reads retryAfter in the body when the header is missing or invalid', async () => {
    const body = JSON.stringify({ error: { message: 'Quota', retryAfter: 300 } });
    expect(await readHttpError(new Response(body, { status: 429, headers: { 'Retry-After': 'soon' } }))).toEqual({
      type: 'error',
      code: 'http-429',
      status: 429,
      message: 'Quota',
      retryAfter: 300,
    });
  });

  it('prefers the header, then retryAfter, then error.retryAfter', async () => {
    const body = JSON.stringify({ retryAfter: 60, error: { message: 'Quota', retryAfter: 300 } });
    const withHeader = new Response(body, { status: 429, headers: { 'Retry-After': '42' } });
    expect((await readHttpError(withHeader)).retryAfter).toBe(42);
    expect((await readHttpError(new Response(body, { status: 429 }))).retryAfter).toBe(60);
    expect(resolveRetryAfter(null, { retryAfter: 0, error: { retryAfter: 300 } })).toBe(300);
    expect(resolveRetryAfter('0', { retryAfter: -5 })).toBeUndefined();
  });

  it('has no retryAfter without the header', async () => {
    expect(await readHttpError(new Response('', { status: 503 }))).toEqual({
      type: 'error',
      code: 'http-503',
      status: 503,
      message: 'The request failed (HTTP 503).',
    });
  });
});
