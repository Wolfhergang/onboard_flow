import { describe, expect, it } from 'vitest';
import { platformRedirectUrl, SESSION_TOKEN_PARAM } from './configurePlatform';

describe('platformRedirectUrl', () => {
  it('adds the session token as a query parameter', () => {
    const url = new URL(platformRedirectUrl('https://app.example.com/session-transfer', 'a b+c'));
    expect(url.origin + url.pathname).toBe('https://app.example.com/session-transfer');
    expect(url.searchParams.get(SESSION_TOKEN_PARAM)).toBe('a b+c');
  });

  it('keeps existing query parameters', () => {
    const url = new URL(platformRedirectUrl('https://app.example.com/?lang=es', 'tok'));
    expect(url.searchParams.get('lang')).toBe('es');
    expect(url.searchParams.get(SESSION_TOKEN_PARAM)).toBe('tok');
  });
});
