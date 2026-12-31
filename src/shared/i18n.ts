import { Language } from './types';

export interface Dict {
  appName: string;
  tagline: string;
  startRecording: string;
  stopRecording: string;
  recordingActive: string;
  pausedLabel: string;
  openStudio: string;
  recentGuides: string;
  noGuidesYet: string;
  stepsCount: string;
  autoPrivacy: string;
  smartZoom: string;
  localPrivacyBadge: string;
  proBadge: string;
  freeBadge: string;
  upgradePro: string;
  previewDemo: string;
  exportStudio: string;
  library: string;
  steps: string;
  newGuide: string;
  loadSample: string;
  importPackage: string;
  addNote: string;
  deleteGuide: string;
  confirmDeleteGuide: string;
  confirmDeleteStep: string;
  stepTitleLabel: string;
  stepDescLabel: string;
  stepTipLabel: string;
  stepTipPlaceholder: string;
  tabStyle: string;
  tabPrivacy: string;
  tabAI: string;
  toolSelect: string;
  toolBlur: string;
  toolHighlight: string;
  toolArrow: string;
  toolCallout: string;
  deleteAnnotation: string;
  clearAnnotations: string;
  canvasHint: string;
  backgroundPreset: string;
  zoomMode: string;
  zoomFull: string;
  zoomFocus: string;
  zoomTight: string;
  spotlight: string;
  spotlightOpacity: string;
  browserFrame: string;
  padding: string;
  borderRadius: string;
  dropShadow: string;
  stepBadge: string;
  accentColor: string;
  whiteLabel: string;
  hideWatermark: string;
  brandName: string;
  footerText: string;
  privacyShieldTitle: string;
  privacyShieldDesc: string;
  detectPasswords: string;
  detectEmails: string;
  detectPhones: string;
  detectCards: string;
  detectApiKeys: string;
  blurStyle: string;
  gaussian: string;
  mosaic: string;
  blurIntensity: string;
  customRegex: string;
  scanNow: string;
  scanResult: string;
  aiTitle: string;
  aiSubtitle: string;
  aiProvider: string;
  aiApiKey: string;
  aiBaseUrl: string;
  aiModel: string;
  aiTone: string;
  toneConcise: string;
  toneFriendly: string;
  toneEnterprise: string;
  polishGuide: string;
  translateToEn: string;
  translateToZh: string;
  translateToJa: string;
  translateToEs: string;
  aiKeyRequired: string;
  aiSuccess: string;
  exportTitle: string;
  exportSubtitle: string;
  exportMarkdown: string;
  exportMarkdownDesc: string;
  exportRichHtml: string;
  exportRichHtmlDesc: string;
  exportInteractiveHtml: string;
  exportInteractiveHtmlDesc: string;
  exportPoster: string;
  exportPosterDesc: string;
  exportPdf: string;
  exportPdfDesc: string;
  exportJson: string;
  exportJsonDesc: string;
  download: string;
  copy: string;
  copied: string;
  openPrint: string;
  proOnlyUnlock: string;
  licenseTitle: string;
  licenseSubtitle: string;
  licenseActive: string;
  licenseKeyPlaceholder: string;
  activate: string;
  deactivate: string;
  demoKeyHint: string;
  close: string;
  saved: string;
  demoModeGuide: string;
  demoModePlay: string;
  demoModeStop: string;
  prev: string;
  next: string;
  finishDemo: string;
  bgAurora: string;
  bgOcean: string;
  bgSunset: string;
  bgCarbon: string;
  bgPaper: string;
  bgNone: string;
  calloutPrompt: string;
  noteDefaultTitle: string;
  noteDefaultDesc: string;
}

const en: Dict = {
  appName: 'StepCraft',
  tagline: 'Studio SOP & Interactive Demo Recorder',
  startRecording: 'Start Recording',
  stopRecording: 'Stop & Open Studio',
  recordingActive: 'Recording in progress',
  pausedLabel: 'Paused',
  openStudio: 'Open Studio Workspace',
  recentGuides: 'Recent Guides',
  noGuidesYet: 'No guides yet — start recording or load our sample!',
  stepsCount: '{n} steps',
  autoPrivacy: 'Auto-Privacy Shield',
  smartZoom: 'Smart Auto-Zoom',
  localPrivacyBadge: '100% Local · Zero Cloud',
  proBadge: 'PRO',
  freeBadge: 'FREE',
  upgradePro: 'Upgrade to Pro',
  previewDemo: 'Interactive Demo',
  exportStudio: 'Export Studio',
  library: 'Library',
  steps: 'Steps',
  newGuide: 'New Guide',
  loadSample: 'Sample',
  importPackage: 'Import',
  addNote: 'Add Note',
  deleteGuide: 'Delete Guide',
  confirmDeleteGuide: 'Delete this guide permanently?',
  confirmDeleteStep: 'Delete this step?',
  stepTitleLabel: 'Step Title',
  stepDescLabel: 'Instruction / Details',
  stepTipLabel: 'Pro Tip (optional)',
  stepTipPlaceholder: 'Add a helpful note, shortcut, or warning…',
  tabStyle: 'Style',
  tabPrivacy: 'Privacy',
  tabAI: 'AI',
  toolSelect: 'Select',
  toolBlur: 'Redact',
  toolHighlight: 'Box',
  toolArrow: 'Arrow',
  toolCallout: 'Label',
  deleteAnnotation: 'Delete item',
  clearAnnotations: 'Clear',
  canvasHint: 'Drag on canvas to add redactions, boxes, or arrows',
  backgroundPreset: 'Studio Frame Background',
  zoomMode: 'Smart Zoom',
  zoomFull: 'Full Page',
  zoomFocus: 'Smart Focus',
  zoomTight: 'Tight Zoom',
  spotlight: 'Spotlight Dimming',
  spotlightOpacity: 'Dim Opacity',
  browserFrame: 'macOS Browser Chrome',
  padding: 'Frame Padding',
  borderRadius: 'Corner Radius',
  dropShadow: 'Studio Drop Shadow',
  stepBadge: 'Step Number Badge',
  accentColor: 'Accent Color',
  whiteLabel: 'White-Label Footer',
  hideWatermark: 'Hide StepCraft badge',
  brandName: 'Brand Name',
  footerText: 'Footer Text',
  privacyShieldTitle: 'Auto-Privacy Shield',
  privacyShieldDesc: 'Irreversible pixel-level redaction rendered directly into screenshots.',
  detectPasswords: 'Passwords & Secrets',
  detectEmails: 'Email Addresses',
  detectPhones: 'Phone Numbers (Global + CN)',
  detectCards: 'Credit Card Numbers',
  detectApiKeys: 'API Keys & JWT Tokens',
  blurStyle: 'Redaction Style',
  gaussian: 'Gaussian Blur',
  mosaic: 'Mosaic Pixels',
  blurIntensity: 'Strength',
  customRegex: 'Custom Regex (optional)',
  scanNow: 'Scan & Redact Secrets',
  scanResult: 'Found & redacted {n} sensitive regions',
  aiTitle: 'BYOK AI SOP Polisher',
  aiSubtitle: 'Your key stays local and calls your chosen provider directly.',
  aiProvider: 'Provider',
  aiApiKey: 'API Key',
  aiBaseUrl: 'Base URL',
  aiModel: 'Model',
  aiTone: 'Writing Tone',
  toneConcise: 'Concise',
  toneFriendly: 'Friendly',
  toneEnterprise: 'Enterprise SOP',
  polishGuide: 'Polish Whole Guide',
  translateToEn: '→ EN',
  translateToZh: '→ 中文',
  translateToJa: '→ 日本語',
  translateToEs: '→ ES',
  aiKeyRequired: 'Enter an API key first (Ollama can run locally without a key).',
  aiSuccess: 'AI polish complete!',
  exportTitle: 'Export Studio',
  exportSubtitle: 'One click to ship SOPs, interactive demos, and posters — 100% client-side.',
  exportMarkdown: 'Markdown + Images (.zip)',
  exportMarkdownDesc: 'GitHub, Obsidian, VitePress & docs ready',
  exportRichHtml: 'Copy for Notion / Feishu',
  exportRichHtmlDesc: 'Paste directly into Notion, Feishu, Yuque or Confluence',
  exportInteractiveHtml: 'Interactive Demo (.html)',
  exportInteractiveHtmlDesc: 'Single offline file with SOP view + Supademo click-through mode',
  exportPoster: 'Vertical Long Poster (.png)',
  exportPosterDesc: 'Stitched high-res infographic perfect for WeChat, X & Xiaohongshu',
  exportPdf: 'Print-Ready PDF',
  exportPdfDesc: 'Crisp vector text + Studio frames with page-break control',
  exportJson: 'Project Package (.stepcraft.json)',
  exportJsonDesc: 'Lossless backup you can re-import and keep editing',
  download: 'Download',
  copy: 'Copy',
  copied: 'Copied!',
  openPrint: 'Print / PDF',
  proOnlyUnlock: 'Unlock Pro',
  licenseTitle: 'StepCraft Pro License',
  licenseSubtitle: 'One-time purchase · Lifetime updates · 100% local & privacy-first.',
  licenseActive: 'Pro Unlocked',
  licenseKeyPlaceholder: 'Enter license key (e.g. STEPCRAFT-PRO-DEMO-2026)',
  activate: 'Activate',
  deactivate: 'Deactivate',
  demoKeyHint: 'Preview all Pro features instantly with key:',
  close: 'Close',
  saved: 'Saved locally',
  demoModeGuide: 'SOP Guide',
  demoModePlay: 'Auto Play',
  demoModeStop: 'Pause',
  prev: 'Previous',
  next: 'Next',
  finishDemo: 'Replay Demo',
  bgAurora: 'Aurora',
  bgOcean: 'Ocean',
  bgSunset: 'Sunset',
  bgCarbon: 'Carbon',
  bgPaper: 'Paper',
  bgNone: 'Raw',
  calloutPrompt: 'Callout label text:',
  noteDefaultTitle: 'Important Note',
  noteDefaultDesc: 'Add context, prerequisites, or a helpful reminder for your readers.',
};

const zhCN: Dict = {
  appName: 'StepCraft',
  tagline: '摄影棚级 SOP 教程与交互演示录制器',
  startRecording: '开始录制操作',
  stopRecording: '结束并打开工作室',
  recordingActive: '正在录制当前网页…',
  pausedLabel: '已暂停',
  openStudio: '打开 Studio 工作台',
  recentGuides: '最近文档',
  noGuidesYet: '还没有文档 — 点击上方开始录制，或直接体验内置示例！',
  stepsCount: '共 {n} 步',
  autoPrivacy: '自动隐私打码',
  smartZoom: '智能聚焦放大',
  localPrivacyBadge: '100% 本地运行 · 零云端上传',
  proBadge: 'PRO',
  freeBadge: '免费',
  upgradePro: '解锁 Pro 专业版',
  previewDemo: '交互演示预览',
  exportStudio: '导出工坊',
  library: '文档库',
  steps: '步骤列表',
  newGuide: '新建文档',
  loadSample: '加载示例',
  importPackage: '导入工程',
  addNote: '插入说明卡',
  deleteGuide: '删除文档',
  confirmDeleteGuide: '确定永久删除这份文档吗？',
  confirmDeleteStep: '确定删除这一步吗？',
  stepTitleLabel: '步骤标题',
  stepDescLabel: '操作说明 / 细节',
  stepTipLabel: '补充提示（可选）',
  stepTipPlaceholder: '比如：快捷键、注意事项或常见坑…',
  tabStyle: '摄影棚外观',
  tabPrivacy: '隐私护盾',
  tabAI: 'AI 润色',
  toolSelect: '选择/移动',
  toolBlur: '打码',
  toolHighlight: '高亮框',
  toolArrow: '箭头',
  toolCallout: '文字气泡',
  deleteAnnotation: '删除标注',
  clearAnnotations: '清空',
  canvasHint: '在画布上拖拽即可添加打码、高亮框或指示箭头',
  backgroundPreset: '背景氛围（Studio Frame）',
  zoomMode: '智能聚焦模式',
  zoomFull: '完整画面',
  zoomFocus: '智能聚焦',
  zoomTight: '特写放大',
  spotlight: '聚光灯暗角',
  spotlightOpacity: '暗角强度',
  browserFrame: 'macOS 浏览器外框',
  padding: '画框留白',
  borderRadius: '圆角半径',
  dropShadow: '摄影棚阴影',
  stepBadge: '步骤编号角标',
  accentColor: '主题强调色',
  whiteLabel: '品牌去水印',
  hideWatermark: '隐藏 StepCraft 角标',
  brandName: '品牌名称',
  footerText: '页脚文案',
  privacyShieldTitle: '自动隐私护盾',
  privacyShieldDesc: '像素级不可逆打码，直接烧录进导出图片中，彻底杜绝泄密。',
  detectPasswords: '密码与密钥字段',
  detectEmails: '电子邮箱地址',
  detectPhones: '手机号（国际 + 中国大陆）',
  detectCards: '银行卡 / 信用卡号',
  detectApiKeys: 'API Key 与 JWT 令牌',
  blurStyle: '打码样式',
  gaussian: '高斯模糊',
  mosaic: '马赛克像素',
  blurIntensity: '模糊强度',
  customRegex: '自定义敏感正则（可选）',
  scanNow: '一键扫描并打码',
  scanResult: '已自动发现并打码 {n} 处敏感信息',
  aiTitle: '自带 Key · AI 润色工坊',
  aiSubtitle: 'API Key 仅存本地浏览器，直连你选择的模型服务商。',
  aiProvider: '模型服务商',
  aiApiKey: 'API Key',
  aiBaseUrl: '接口地址 Base URL',
  aiModel: '模型名称',
  aiTone: '文案风格',
  toneConcise: '简洁干练',
  toneFriendly: '新手友好',
  toneEnterprise: '企业规范 SOP',
  polishGuide: '一键润色整篇教程',
  translateToEn: '译为英文',
  translateToZh: '译为中文',
  translateToJa: '译为日文',
  translateToEs: '译为西语',
  aiKeyRequired: '请先填写 API Key（本地 Ollama 可留空）。',
  aiSuccess: 'AI 润色完成！',
  exportTitle: '导出工坊 Export Studio',
  exportSubtitle: '全部在本地浏览器一键生成，零服务器费用、零隐私风险。',
  exportMarkdown: 'Markdown + 图片包 (.zip)',
  exportMarkdownDesc: '直接丢进 GitHub、Obsidian、VitePress 或文档站',
  exportRichHtml: '复制给飞书 / Notion / 语雀',
  exportRichHtmlDesc: '带排版和高清图，粘贴即得精美在线文档',
  exportInteractiveHtml: '交互式点击演示 (.html)',
  exportInteractiveHtmlDesc: '单文件离线可开，支持 SOP 阅读 + Supademo 互动点击模式',
  exportPoster: '一图流竖版长图 (.png)',
  exportPosterDesc: '封面 + 全步骤卡片自动拼接，最适合发微信、小红书、即刻',
  exportPdf: '高清打印版 PDF',
  exportPdfDesc: '矢量文字 + 防跨页截断，适合内部培训与交付手册',
  exportJson: '无损工程包 (.stepcraft.json)',
  exportJsonDesc: '完整保存原图与标注，随时重新导入继续编辑',
  download: '下载',
  copy: '复制',
  copied: '已复制！',
  openPrint: '打印 / PDF',
  proOnlyUnlock: '解锁 Pro',
  licenseTitle: 'StepCraft Pro 买断授权',
  licenseSubtitle: '一次买断 · 终身更新 · 100% 本地隐私安全',
  licenseActive: 'Pro 专业版已激活',
  licenseKeyPlaceholder: '输入授权码（体验码：STEPCRAFT-PRO-DEMO-2026）',
  activate: '立即激活',
  deactivate: '退出授权',
  demoKeyHint: '测试体验全部 Pro 功能可用内置演示码：',
  close: '关闭',
  saved: '已自动保存至本地',
  demoModeGuide: '图文教程模式',
  demoModePlay: '自动播放',
  demoModeStop: '暂停播放',
  prev: '上一步',
  next: '下一步',
  finishDemo: '重新演示',
  bgAurora: '极光紫',
  bgOcean: '深海蓝',
  bgSunset: '日落橙',
  bgCarbon: '暗夜黑',
  bgPaper: '纯净纸',
  bgNone: '原图无框',
  calloutPrompt: '输入气泡提示文字：',
  noteDefaultTitle: '操作前提示',
  noteDefaultDesc: '在这里补充前置条件、注意事项或关键背景信息。',
};

export function getDict(lang: Language): Dict {
  return lang === 'zh-CN' ? zhCN : en;
}

export function fmt(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
    template,
  );
}
