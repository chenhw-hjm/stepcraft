import { describe, expect, it } from 'vitest';
import { maskSensitiveValue, shouldCoalesceStep } from '../src/content/coalescer';
import { Step } from '../src/shared/types';

function makeStep(overrides: Partial<Step>): Step {
  return {
    id: 's1',
    order: 1,
    type: 'click',
    title: 'Click "Save"',
    description: '',
    url: 'https://example.com',
    pageTitle: 'Example',
    timestamp: 1000,
    viewport: { width: 1280, height: 720, dpr: 1 },
    clickTarget: { x: 0.5, y: 0.5, selector: 'button.save' },
    annotations: [],
    ...overrides,
  };
}

describe('coalescer', () => {
  it('merges rapid duplicate clicks into dblclick', () => {
    const prev = makeStep({ timestamp: 1000 });
    const next = makeStep({ id: 's2', timestamp: 1220 });
    const res = shouldCoalesceStep(prev, next);
    expect(res.action).toBe('replace');
    expect(res.merged?.type).toBe('dblclick');
    expect(res.merged?.title).toBe('Double-click "Save"');
  });

  it('coalesces sequential typing into the same field', () => {
    const prev = makeStep({ type: 'input', timestamp: 1000, title: 'Type "he" into "Name"' });
    const next = makeStep({ type: 'input', timestamp: 2200, title: 'Type "hello" into "Name"' });
    const res = shouldCoalesceStep(prev, next);
    expect(res.action).toBe('replace');
    expect(res.merged?.title).toBe('Type "hello" into "Name"');
  });

  it('masks password and secret input values', () => {
    expect(maskSensitiveValue('mySuperSecret', { inputType: 'password' })).toBe('••••••••');
    expect(maskSensitiveValue('sk_12345', { fieldName: 'api_key' })).toBe('••••••••');
    expect(maskSensitiveValue('hello world', { inputType: 'text', fieldName: 'title' })).toBe('hello world');
  });
});
