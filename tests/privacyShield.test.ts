import { describe, expect, it } from 'vitest';
import { detectSensitiveText } from '../src/content/privacyShield';
import { DEFAULT_PRIVACY_SETTINGS } from '../src/shared/types';

describe('privacyShield', () => {
  it('detects emails, CN phone numbers, credit cards, and API keys', () => {
    expect(detectSensitiveText('contact alice@acme-corp.com now', DEFAULT_PRIVACY_SETTINGS)?.reason).toBe('email');
    expect(detectSensitiveText('手机号 13812345678 请保密', DEFAULT_PRIVACY_SETTINGS)?.reason).toBe('phone');
    expect(detectSensitiveText('card 4532 1234 5678 9010', DEFAULT_PRIVACY_SETTINGS)?.reason).toBe('card');
    expect(
      detectSensitiveText('token=sk-live-98fA42b7K0mP3xQ9vL2wZ8rT6yH1', DEFAULT_PRIVACY_SETTINGS)?.reason,
    ).toBe('api-key');
  });

  it('supports custom regex redaction rules', () => {
    const settings = { ...DEFAULT_PRIVACY_SETTINGS, customRegex: 'ORD-\\d{8}' };
    expect(detectSensitiveText('Order ORD-20261231 shipped', settings)?.reason).toBe('custom');
  });

  it('handles invalid custom regex gracefully without throwing', () => {
    const settings = { ...DEFAULT_PRIVACY_SETTINGS, customRegex: '[unclosed' };
    expect(detectSensitiveText('safe text here', settings)).toBeNull();
  });
});
