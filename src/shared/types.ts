export type Language = 'en' | 'zh-CN';

export type StepType =
  | 'click'
  | 'dblclick'
  | 'input'
  | 'select'
  | 'keypress'
  | 'navigate'
  | 'manual_snap'
  | 'note';

export type BackgroundPreset =
  | 'aurora'
  | 'ocean'
  | 'sunset'
  | 'carbon'
  | 'paper'
  | 'none';

export type ZoomMode = 'full' | 'focus' | 'tight';

export type BlurStyle = 'gaussian' | 'mosaic';

export type AnnotationTool = 'select' | 'blur' | 'highlight' | 'arrow' | 'callout';

export interface NormalizedPoint {
  x: number; // 0..1
  y: number; // 0..1
}

export interface NormalizedRect {
  x: number; // 0..1
  y: number; // 0..1
  w: number; // 0..1
  h: number; // 0..1
}

export interface BaseAnnotation {
  id: string;
  color?: string;
}

export interface ClickAnnotation extends BaseAnnotation {
  kind: 'click';
  x: number;
  y: number;
  label?: string;
}

export interface BlurAnnotation extends BaseAnnotation {
  kind: 'blur';
  rect: NormalizedRect;
  blurStyle: BlurStyle;
  intensity: number; // 4..32
  autoDetected?: boolean;
  reason?: string;
}

export interface HighlightAnnotation extends BaseAnnotation {
  kind: 'highlight';
  rect: NormalizedRect;
  strokeWidth?: number;
}

export interface ArrowAnnotation extends BaseAnnotation {
  kind: 'arrow';
  from: NormalizedPoint;
  to: NormalizedPoint;
  strokeWidth?: number;
}

export interface CalloutAnnotation extends BaseAnnotation {
  kind: 'callout';
  x: number;
  y: number;
  text: string;
}

export type Annotation =
  | ClickAnnotation
  | BlurAnnotation
  | HighlightAnnotation
  | ArrowAnnotation
  | CalloutAnnotation;

export interface ClickTarget {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  rect?: NormalizedRect;
  label?: string;
  selector?: string;
}

export interface ViewportMeta {
  width: number;
  height: number;
  dpr: number;
}

export interface Step {
  id: string;
  order: number;
  type: StepType;
  title: string;
  description: string;
  url: string;
  pageTitle: string;
  timestamp: number;
  screenshotDataUrl?: string;
  viewport: ViewportMeta;
  clickTarget?: ClickTarget;
  annotations: Annotation[];
  zoomOverride?: ZoomMode;
  tip?: string;
}

export interface StudioStyle {
  backgroundPreset: BackgroundPreset;
  zoomMode: ZoomMode;
  spotlight: boolean;
  spotlightOpacity: number; // 0.1..0.85
  browserFrame: boolean;
  padding: number; // 0..120
  borderRadius: number; // 0..32
  shadow: boolean;
  accentColor: string;
  showStepBadge: boolean;
}

export interface BrandConfig {
  hideWatermark: boolean;
  brandName: string;
  footerText: string;
}

export interface Guide {
  id: string;
  title: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  language: Language;
  steps: Step[];
  style: StudioStyle;
  brand: BrandConfig;
  tags: string[];
}

export interface PrivacySettings {
  enabled: boolean;
  passwords: boolean;
  emails: boolean;
  phones: boolean;
  cards: boolean;
  apiKeys: boolean;
  blurStyle: BlurStyle;
  blurIntensity: number;
  customRegex: string;
  customSelectors: string;
}

export interface AppSettings {
  language: Language;
  autoSmartZoom: boolean;
  privacy: PrivacySettings;
}

export type AIProvider = 'deepseek' | 'openai' | 'gemini' | 'ollama' | 'custom';

export type AITone = 'concise' | 'friendly' | 'enterprise';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
  tone: AITone;
}

export interface LicenseState {
  isPro: boolean;
  key?: string;
  customerEmail?: string;
  activatedAt?: number;
  mode?: 'demo' | 'lemonsqueezy';
  instanceId?: string;
}

export interface RecordingSession {
  active: boolean;
  paused: boolean;
  tabId: number | null;
  guideId: string | null;
  stepCount: number;
  startedAt: number;
}

export const DEFAULT_STUDIO_STYLE: StudioStyle = {
  backgroundPreset: 'aurora',
  zoomMode: 'focus',
  spotlight: true,
  spotlightOpacity: 0.36,
  browserFrame: true,
  padding: 56,
  borderRadius: 16,
  shadow: true,
  accentColor: '#6366f1',
  showStepBadge: true,
};

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  hideWatermark: false,
  brandName: 'StepCraft',
  footerText: 'Generated locally with StepCraft',
};

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  enabled: true,
  passwords: true,
  emails: true,
  phones: true,
  cards: true,
  apiKeys: true,
  blurStyle: 'gaussian',
  blurIntensity: 14,
  customRegex: '',
  customSelectors: '',
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  language: 'zh-CN',
  autoSmartZoom: true,
  privacy: DEFAULT_PRIVACY_SETTINGS,
};

export const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'deepseek',
  apiKey: '',
  baseUrl: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
  tone: 'concise',
};

export const DEFAULT_RECORDING_SESSION: RecordingSession = {
  active: false,
  paused: false,
  tabId: null,
  guideId: null,
  stepCount: 0,
  startedAt: 0,
};

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
