import { Step } from '../shared/types';

export interface CoalesceOptions {
  duplicateClickWindowMs?: number;
  inputCoalesceWindowMs?: number;
}

const SENSITIVE_FIELD_RE = /(pass(word)?|pwd|secret|token|cvv|cvc|ssn|pin|apikey|api_key|api-key)/i;

export function maskSensitiveValue(
  value: string,
  meta?: { inputType?: string; fieldName?: string; autocomplete?: string },
): string {
  const type = (meta?.inputType || '').toLowerCase();
  const field = meta?.fieldName || '';
  const ac = (meta?.autocomplete || '').toLowerCase();
  if (
    type === 'password' ||
    SENSITIVE_FIELD_RE.test(field) ||
    ac.includes('password') ||
    ac.includes('cc-')
  ) {
    return '••••••••';
  }
  return value.length > 36 ? value.slice(0, 35) + '…' : value;
}

export function shouldCoalesceStep(
  prev: Step | undefined,
  next: Step,
  opts: CoalesceOptions = {},
): { action: 'append' | 'replace' | 'skip'; merged?: Step } {
  if (!prev) return { action: 'append' };

  const clickWindow = opts.duplicateClickWindowMs ?? 500;
  const inputWindow = opts.inputCoalesceWindowMs ?? 5000;
  const dt = next.timestamp - prev.timestamp;

  const prevSel = prev.clickTarget?.selector;
  const nextSel = next.clickTarget?.selector;

  // Merge rapid duplicate clicks on the same element into dblclick
  if (
    (prev.type === 'click' || prev.type === 'dblclick') &&
    next.type === 'click' &&
    prevSel &&
    prevSel === nextSel &&
    dt >= 0 &&
    dt < clickWindow
  ) {
    if (prev.type === 'click') {
      return {
        action: 'replace',
        merged: {
          ...prev,
          type: 'dblclick',
          title: prev.title.replace(/^Click /, 'Double-click ').replace(/^点击/, '双击'),
          timestamp: next.timestamp,
        },
      };
    }
    return { action: 'skip' };
  }

  // Coalesce sequential typing into the same input field into a single clean step
  if (
    prev.type === 'input' &&
    next.type === 'input' &&
    prevSel &&
    prevSel === nextSel &&
    dt >= 0 &&
    dt < inputWindow
  ) {
    return {
      action: 'replace',
      merged: {
        ...prev,
        title: next.title,
        description: next.description,
        timestamp: next.timestamp,
        screenshotDataUrl: next.screenshotDataUrl || prev.screenshotDataUrl,
        annotations: next.annotations.length ? next.annotations : prev.annotations,
      },
    };
  }

  return { action: 'append' };
}
