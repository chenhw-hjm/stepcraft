import { Language } from '../shared/types';

export interface SemanticTargetInfo {
  label: string;
  role: string;
  landmark?: string;
  selector: string;
}

function cleanText(raw: string | null | undefined, maxLen = 48): string {
  if (!raw) return '';
  const collapsed = raw.replace(/\s+/g, ' ').trim();
  if (!collapsed) return '';
  return collapsed.length > maxLen ? collapsed.slice(0, maxLen - 1) + '…' : collapsed;
}

export function getSimpleSelector(el: Element): string {
  if (el.id) return `#${el.id}`;
  const testId = el.getAttribute('data-testid') || el.getAttribute('data-cy');
  if (testId) return `[data-testid="${testId}"]`;
  const tag = el.tagName.toLowerCase();
  const name = el.getAttribute('name');
  if (name) return `${tag}[name="${name}"]`;
  const aria = el.getAttribute('aria-label');
  if (aria) return `${tag}[aria-label="${cleanText(aria, 32)}"]`;
  const cls = Array.from(el.classList || [])
    .filter((c) => !/^(hover|focus|active|js-|tw-|css-)/.test(c))
    .slice(0, 2);
  if (cls.length) return `${tag}.${cls.join('.')}`;
  return tag;
}

function findLandmark(el: Element, lang: Language): string | undefined {
  const landmarkEl = el.closest('nav, aside, header, footer, main, [role="dialog"], form');
  if (!landmarkEl) return undefined;
  const tag = landmarkEl.tagName.toLowerCase();
  const role = landmarkEl.getAttribute('role');
  const zh = lang === 'zh-CN';
  if (role === 'dialog') return zh ? '弹窗' : 'the modal';
  if (tag === 'nav' || tag === 'aside') return zh ? '导航栏' : 'the sidebar';
  if (tag === 'header') return zh ? '顶部栏' : 'the top bar';
  if (tag === 'footer') return zh ? '底部栏' : 'the footer';
  if (tag === 'form') return zh ? '表单' : 'the form';
  return undefined;
}

function findAssociatedLabelText(el: Element): string {
  if (el.id) {
    try {
      const lbl = el.ownerDocument.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (lbl?.textContent) return cleanText(lbl.textContent);
    } catch {
      const lbl = el.ownerDocument.querySelector(`label[for="${el.id}"]`);
      if (lbl?.textContent) return cleanText(lbl.textContent);
    }
  }
  const parentLabel = el.closest('label');
  if (parentLabel?.textContent) return cleanText(parentLabel.textContent);
  return '';
}

export function extractSemanticInfo(rawEl: Element, lang: Language = 'zh-CN'): SemanticTargetInfo {
  const el =
    rawEl.closest('button, a, [role="button"], [role="menuitem"], [role="tab"], input, select, textarea, label') ??
    rawEl;

  const tag = el.tagName.toLowerCase();
  const role = el.getAttribute('role') || tag;

  // Priority waterfall for natural, human-readable label
  const candidates: (string | null | undefined)[] = [
    el.getAttribute('aria-label'),
    findAssociatedLabelText(el),
    tag === 'input' || tag === 'textarea' ? el.getAttribute('placeholder') : '',
    el.getAttribute('title'),
    el.getAttribute('alt'),
    el.querySelector?.('svg title')?.textContent,
    tag !== 'input' && tag !== 'select' && tag !== 'textarea' ? el.textContent : '',
    el.getAttribute('data-testid') || el.getAttribute('data-cy'),
    el.getAttribute('name'),
  ];

  let label = '';
  for (const c of candidates) {
    const cleaned = cleanText(c);
    if (cleaned) {
      label = cleaned;
      break;
    }
  }

  if (!label) {
    label = tag === 'input' ? (lang === 'zh-CN' ? '输入框' : 'input field') : tag;
  }

  return {
    label,
    role,
    landmark: findLandmark(el, lang),
    selector: getSimpleSelector(el),
  };
}

export function buildStepTitle(
  action: 'click' | 'dblclick' | 'input' | 'select' | 'keypress' | 'navigate',
  info: { label: string; landmark?: string; valuePreview?: string },
  lang: Language = 'zh-CN',
): string {
  const zh = lang === 'zh-CN';
  const lbl = info.label || (zh ? '元素' : 'element');

  switch (action) {
    case 'dblclick':
      return zh
        ? `双击${info.landmark ? info.landmark + '中的' : ''}「${lbl}」`
        : `Double-click "${lbl}"${info.landmark ? ` in ${info.landmark}` : ''}`;
    case 'input':
      if (info.valuePreview) {
        return zh
          ? `在「${lbl}」中输入「${cleanText(info.valuePreview, 24)}」`
          : `Type "${cleanText(info.valuePreview, 24)}" into "${lbl}"`;
      }
      return zh ? `在「${lbl}」中输入内容` : `Enter text in "${lbl}"`;
    case 'select':
      return zh
        ? `在「${lbl}」中选择「${info.valuePreview || (zh ? '选项' : 'option')}」`
        : `Select "${info.valuePreview || 'option'}" in "${lbl}"`;
    case 'keypress':
      return zh ? `按下快捷键 ${lbl}` : `Press ${lbl}`;
    case 'navigate':
      return zh ? `打开页面：${cleanText(lbl, 40)}` : `Navigate to ${cleanText(lbl, 40)}`;
    case 'click':
    default:
      return zh
        ? `点击${info.landmark ? info.landmark + '中的' : ''}「${lbl}」`
        : `Click "${lbl}"${info.landmark ? ` in ${info.landmark}` : ''}`;
  }
}
