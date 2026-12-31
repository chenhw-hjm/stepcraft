import { describe, expect, it } from 'vitest';
import { buildStepTitle, extractSemanticInfo } from '../src/content/semanticName';

describe('semanticName', () => {
  it('prefers aria-label and includes landmark context', () => {
    document.body.innerHTML = `<nav><button aria-label="API Keys">Icons</button></nav>`;
    const btn = document.querySelector('button')!;
    const info = extractSemanticInfo(btn, 'en');
    expect(info.label).toBe('API Keys');
    expect(info.landmark).toBe('the sidebar');
    expect(buildStepTitle('click', info, 'en')).toBe('Click "API Keys" in the sidebar');
  });

  it('uses associated <label for> on input elements', () => {
    document.body.innerHTML = `<form><label for="email">Work Email</label><input id="email" type="email" /></form>`;
    const input = document.querySelector('input')!;
    const info = extractSemanticInfo(input, 'zh-CN');
    expect(info.label).toBe('Work Email');
    expect(buildStepTitle('input', { label: info.label, valuePreview: 'a@b.com' }, 'zh-CN')).toContain(
      '在「Work Email」中输入「a@b.com」',
    );
  });

  it('falls back to visible text or placeholder', () => {
    document.body.innerHTML = `<button><span>Generate Key</span></button><input placeholder="Search projects" />`;
    const btn = document.querySelector('span')!;
    expect(extractSemanticInfo(btn, 'en').label).toBe('Generate Key');
    const input = document.querySelector('input')!;
    expect(extractSemanticInfo(input, 'en').label).toBe('Search projects');
  });
});
