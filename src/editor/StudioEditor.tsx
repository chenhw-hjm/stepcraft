import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Crown,
  Download,
  FilePlus2,
  Globe,
  Play,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  AIConfig,
  AIProvider,
  AnnotationTool,
  BackgroundPreset,
  DEFAULT_AI_CONFIG,
  DEFAULT_APP_SETTINGS,
  DEFAULT_BRAND_CONFIG,
  DEFAULT_STUDIO_STYLE,
  Guide,
  LicenseState,
  Step,
  ZoomMode,
  createId,
} from '../shared/types';
import {
  deleteGuide,
  getAIConfig,
  getLicenseState,
  getSettings,
  listGuides,
  saveAIConfig,
  saveGuide,
  saveLicenseState,
  saveSettings,
} from '../shared/db';
import { fmt, getDict } from '../shared/i18n';
import { createSampleGuide } from '../shared/sampleGuide';
import { STUDIO_BACKGROUNDS } from '../shared/studioRenderer';
import { AI_PROVIDER_PRESETS, runAIPolish } from '../shared/aiPolisher';
import { parseGuidePackage } from '../shared/exporters/packageExporter';
import { StudioCanvas } from './components/StudioCanvas';
import { ExportModal } from './components/ExportModal';
import { LicenseModal } from './components/LicenseModal';
import { DemoPreviewModal } from './components/DemoPreviewModal';

const ACCENT_SWATCHES = ['#6366f1', '#8b5cf6', '#ec4899', '#0ea5e9', '#10b981', '#f97316', '#0f172a'];

export function StudioEditor() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [inspectorTab, setInspectorTab] = useState<'style' | 'privacy' | 'ai'>('style');
  const [tool, setTool] = useState<AnnotationTool>('select');
  const [settings, setSettings] = useState(DEFAULT_APP_SETTINGS);
  const [aiConfig, setAiConfig] = useState<AIConfig>(DEFAULT_AI_CONFIG);
  const [license, setLicense] = useState<LicenseState>({ isPro: false });
  const [showExport, setShowExport] = useState(false);
  const [showLicense, setShowLicense] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = getDict(settings.language);
  const activeGuide = guides.find((g) => g.id === activeGuideId) ?? null;
  const activeStep = activeGuide?.steps[activeStepIdx] ?? null;

  const toast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 2400);
  };

  useEffect(() => {
    void (async () => {
      const [s, lic, ai, loaded] = await Promise.all([
        getSettings(),
        getLicenseState(),
        getAIConfig(),
        listGuides(),
      ]);
      setSettings(s);
      setLicense(lic);
      setAiConfig(ai);

      let all = loaded;
      if (all.length === 0) {
        const sample = createSampleGuide(s.language);
        await saveGuide(sample);
        all = [sample];
      }
      setGuides(all);

      const urlId = new URLSearchParams(window.location.search).get('guideId');
      const target = all.find((g) => g.id === urlId) ?? all[0];
      setActiveGuideId(target.id);
      setActiveStepIdx(0);
    })();
  }, []);

  const persistGuide = async (updated: Guide) => {
    setGuides((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
    await saveGuide(updated);
  };

  const updateActiveGuide = (patch: Partial<Guide>) => {
    if (!activeGuide) return;
    void persistGuide({ ...activeGuide, ...patch, updatedAt: Date.now() });
  };

  const updateActiveStep = (nextStep: Step) => {
    if (!activeGuide) return;
    const steps = activeGuide.steps.map((s) => (s.id === nextStep.id ? nextStep : s));
    void persistGuide({ ...activeGuide, steps });
  };

  const handleToggleLang = async () => {
    const nextLang: 'en' | 'zh-CN' = settings.language === 'zh-CN' ? 'en' : 'zh-CN';
    const nextSettings = { ...settings, language: nextLang };
    setSettings(nextSettings);
    await saveSettings(nextSettings);
  };

  const handleCreateGuide = async () => {
    const now = Date.now();
    const g: Guide = {
      id: createId('guide'),
      title: settings.language === 'zh-CN' ? '新建操作指南' : 'Untitled Guide',
      description: '',
      createdAt: now,
      updatedAt: now,
      language: settings.language,
      style: { ...DEFAULT_STUDIO_STYLE },
      brand: { ...DEFAULT_BRAND_CONFIG },
      tags: [],
      steps: [
        {
          id: createId('step'),
          order: 1,
          type: 'note',
          title: t.noteDefaultTitle,
          description: t.noteDefaultDesc,
          url: '',
          pageTitle: '',
          timestamp: now,
          viewport: { width: 1280, height: 760, dpr: 2 },
          annotations: [],
        },
      ],
    };
    await saveGuide(g);
    setGuides((prev) => [g, ...prev]);
    setActiveGuideId(g.id);
    setActiveStepIdx(0);
  };

  const handleLoadSample = async () => {
    const sample = createSampleGuide(settings.language);
    await saveGuide(sample);
    setGuides((prev) => [sample, ...prev]);
    setActiveGuideId(sample.id);
    setActiveStepIdx(0);
    toast(t.saved);
  };

  const handleDeleteGuide = async (id: string) => {
    if (!window.confirm(t.confirmDeleteGuide)) return;
    await deleteGuide(id);
    const next = guides.filter((g) => g.id !== id);
    setGuides(next);
    if (activeGuideId === id) {
      setActiveGuideId(next[0]?.id ?? null);
      setActiveStepIdx(0);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseGuidePackage(text);
      await saveGuide(imported);
      setGuides((prev) => [imported, ...prev]);
      setActiveGuideId(imported.id);
      setActiveStepIdx(0);
      toast(t.saved);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Import failed');
    } finally {
      e.target.value = '';
    }
  };

  const addNoteStep = () => {
    if (!activeGuide) return;
    const note: Step = {
      id: createId('step'),
      order: activeGuide.steps.length + 1,
      type: 'note',
      title: t.noteDefaultTitle,
      description: t.noteDefaultDesc,
      url: '',
      pageTitle: '',
      timestamp: Date.now(),
      viewport: { width: 1280, height: 760, dpr: 2 },
      annotations: [],
    };
    const steps = [...activeGuide.steps, note];
    updateActiveGuide({ steps });
    setActiveStepIdx(steps.length - 1);
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    if (!activeGuide) return;
    const target = idx + dir;
    if (target < 0 || target >= activeGuide.steps.length) return;
    const copy = [...activeGuide.steps];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    updateActiveGuide({ steps: copy.map((s, i) => ({ ...s, order: i + 1 })) });
    setActiveStepIdx(target);
  };

  const duplicateStep = (idx: number) => {
    if (!activeGuide) return;
    const orig = activeGuide.steps[idx];
    const copy: Step = {
      ...orig,
      id: createId('step'),
      annotations: orig.annotations.map((a) => ({ ...a, id: createId('ann') })),
    };
    const nextSteps = [...activeGuide.steps];
    nextSteps.splice(idx + 1, 0, copy);
    updateActiveGuide({ steps: nextSteps.map((s, i) => ({ ...s, order: i + 1 })) });
    setActiveStepIdx(idx + 1);
  };

  const removeStep = (idx: number) => {
    if (!activeGuide || activeGuide.steps.length <= 1) return;
    if (!window.confirm(t.confirmDeleteStep)) return;
    const nextSteps = activeGuide.steps
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, order: i + 1 }));
    updateActiveGuide({ steps: nextSteps });
    setActiveStepIdx(Math.max(0, Math.min(idx, nextSteps.length - 1)));
  };

  const handleRunAI = async (mode: 'polish' | 'translate', targetLang = 'English') => {
    if (!activeGuide) return;
    if (!license.isPro) {
      setShowLicense(true);
      return;
    }
    const preset = AI_PROVIDER_PRESETS[aiConfig.provider];
    if (preset.requiresKey && !aiConfig.apiKey.trim()) {
      toast(t.aiKeyRequired);
      return;
    }
    setAiBusy(true);
    try {
      await saveAIConfig(aiConfig);
      const patch = await runAIPolish(activeGuide, aiConfig, mode, targetLang);
      const stepMap = new Map(patch.steps.map((p) => [p.id, p]));
      const nextSteps = activeGuide.steps.map((s) => {
        const hit = stepMap.get(s.id);
        return hit
          ? { ...s, title: hit.title || s.title, description: hit.description ?? s.description, tip: hit.tip || s.tip }
          : s;
      });
      updateActiveGuide({
        title: patch.title || activeGuide.title,
        description: patch.description ?? activeGuide.description,
        steps: nextSteps,
      });
      toast(t.aiSuccess);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'AI request failed');
    } finally {
      setAiBusy(false);
    }
  };

  const bgPresets: { id: BackgroundPreset; label: string }[] = [
    { id: 'aurora', label: t.bgAurora },
    { id: 'ocean', label: t.bgOcean },
    { id: 'sunset', label: t.bgSunset },
    { id: 'carbon', label: t.bgCarbon },
    { id: 'paper', label: t.bgPaper },
    { id: 'none', label: t.bgNone },
  ];

  const updatePrivacy = async (patch: Partial<typeof settings.privacy>) => {
    const next = { ...settings, privacy: { ...settings.privacy, ...patch } };
    setSettings(next);
    await saveSettings(next);
  };

  const syncBlurStyleToCurrentStep = () => {
    if (!activeGuide) return;
    const updated = activeGuide.steps.map((s) => ({
      ...s,
      annotations: s.annotations.map((a) =>
        a.kind === 'blur'
          ? { ...a, blurStyle: settings.privacy.blurStyle, intensity: settings.privacy.blurIntensity }
          : a,
      ),
    }));
    updateActiveGuide({ steps: updated });
    const count = updated.reduce(
      (n, s) => n + s.annotations.filter((a) => a.kind === 'blur').length,
      0,
    );
    toast(fmt(t.scanResult, { n: count }));
  };

  const handleLicenseUpdate = async (state: LicenseState) => {
    setLicense(state);
    await saveLicenseState(state);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100 text-slate-900">
      {/* Top Studio Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4">
        <div className="flex min-w-0 items-center gap-3">
          <img src="./icons/logo.svg" alt="StepCraft" className="h-8 w-8 rounded-lg shadow-sm" />
          {/* Header Title */}
          <div className="min-w-0">
            {activeGuide ? (
              <input
                value={activeGuide.title}
                onChange={(e) => updateActiveGuide({ title: e.target.value })}
                className="w-[260px] truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-bold text-slate-900 hover:border-slate-200 focus:border-indigo-400 focus:bg-white focus:outline-none sm:w-[340px]"
              />
            ) : (
              <div className="text-sm font-bold">StepCraft Studio</div>
            )}
            <div className="flex items-center gap-2 px-1.5 text-[11px] text-slate-400">
              <span>{activeGuide ? fmt(t.stepsCount, { n: activeGuide.steps.length }) : ''}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <Check className="h-3 w-3" />
                {t.saved}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {statusToast && (
            <div className="hidden rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white shadow md:block">
              {statusToast}
            </div>
          )}

          <button
            onClick={handleToggleLang}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Globe className="h-3.5 w-3.5" />
            {settings.language === 'zh-CN' ? 'EN' : '中文'}
          </button>

          <button
            onClick={() => setShowLicense(true)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              license.isPro
                ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 hover:bg-amber-100'
                : 'border border-amber-200 bg-amber-50/60 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            {license.isPro ? t.proBadge : t.upgradePro}
          </button>

          {activeGuide && (
            <>
              <button
                onClick={() => setShowDemo(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-indigo-300 hover:text-indigo-700"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {t.previewDemo}
              </button>
              <button
                onClick={() => setShowExport(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
              >
                <Download className="h-3.5 w-3.5" />
                {t.exportStudio}
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main 3-Column Studio Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar: Guides + Steps Filmstrip */}
        <aside className="flex w-[272px] shrink-0 flex-col border-r border-slate-200 bg-white">
          {/* Library Switcher */}
          <div className="border-b border-slate-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.library}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCreateGuide}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                  title={t.newGuide}
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleLoadSample}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                  title={t.loadSample}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                  title={t.importPackage}
                >
                  <Upload className="h-3.5 w-3.5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </div>
            </div>

            <div className="max-h-28 space-y-1 overflow-y-auto">
              {guides.map((g) => (
                <div
                  key={g.id}
                  onClick={() => {
                    setActiveGuideId(g.id);
                    setActiveStepIdx(0);
                  }}
                  className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    g.id === activeGuideId
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{g.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDeleteGuide(g.id);
                    }}
                    className="hidden rounded p-0.5 text-slate-400 hover:text-rose-600 group-hover:block"
                    title={t.deleteGuide}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Steps List */}
          <div className="flex items-center justify-between px-3 pt-3 pb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {t.steps}
            </span>
            <button
              onClick={addNoteStep}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <StickyNote className="h-3 w-3" />
              {t.addNote}
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-4">
            {activeGuide?.steps.map((s, idx) => (
              <div
                key={s.id}
                onClick={() => setActiveStepIdx(idx)}
                className={`group relative cursor-pointer rounded-xl border p-2.5 transition ${
                  idx === activeStepIdx
                    ? 'border-indigo-400 bg-indigo-50/70 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                      idx === activeStepIdx
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-2 text-xs font-semibold leading-snug text-slate-800">
                      {s.title}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="uppercase">{s.type}</span>
                      {s.annotations.some((a) => a.kind === 'blur') && (
                        <span className="inline-flex items-center gap-0.5 text-emerald-600 font-semibold">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          {s.annotations.filter((a) => a.kind === 'blur').length}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Hover actions */}
                <div className="mt-2 hidden items-center justify-end gap-1 border-t border-slate-200/70 pt-1.5 group-hover:flex">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveStep(idx, -1);
                    }}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveStep(idx, 1);
                    }}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicateStep(idx);
                    }}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeStep(idx);
                    }}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Center Stage: Studio Canvas + Inline Step Editor */}
        <main className="studio-stage-grid flex min-w-0 flex-1 flex-col overflow-y-auto px-6 py-5">
          {activeGuide && activeStep ? (
            <div className="mx-auto flex w-full max-w-[980px] flex-col gap-5">
              <StudioCanvas
                step={activeStep}
                style={activeGuide.style}
                brand={activeGuide.brand}
                tool={tool}
                onToolChange={setTool}
                onUpdateStep={updateActiveStep}
                blurStyle={settings.privacy.blurStyle}
                blurIntensity={settings.privacy.blurIntensity}
                t={t}
              />

              {/* Step Text Editor Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {t.stepTitleLabel}
                    </label>
                    <input
                      value={activeStep.title}
                      onChange={(e) => updateActiveStep({ ...activeStep, title: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {t.stepTipLabel}
                    </label>
                    <input
                      value={activeStep.tip || ''}
                      onChange={(e) => updateActiveStep({ ...activeStep, tip: e.target.value })}
                      placeholder={t.stepTipPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.stepDescLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={activeStep.description}
                    onChange={(e) => updateActiveStep({ ...activeStep, description: e.target.value })}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              {t.noGuidesYet}
            </div>
          )}
        </main>

        {/* Right Inspector Panel */}
        <aside className="flex w-[300px] shrink-0 flex-col border-l border-slate-200 bg-white">
          <div className="grid grid-cols-3 border-b border-slate-200 p-1.5">
            {(['style', 'privacy', 'ai'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setInspectorTab(tab)}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  inspectorTab === tab
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                {tab === 'style' ? t.tabStyle : tab === 'privacy' ? t.tabPrivacy : t.tabAI}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            {activeGuide && inspectorTab === 'style' && (
              <>
                {/* Background Preset Grid */}
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.backgroundPreset}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {bgPresets.map((bg) => (
                      <button
                        key={bg.id}
                        onClick={() =>
                          updateActiveGuide({
                            style: { ...activeGuide.style, backgroundPreset: bg.id },
                          })
                        }
                        className={`group overflow-hidden rounded-xl border p-1 transition ${
                          activeGuide.style.backgroundPreset === bg.id
                            ? 'border-indigo-500 ring-2 ring-indigo-500/25'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className="h-9 w-full rounded-lg border border-black/5"
                          style={{ background: STUDIO_BACKGROUNDS[bg.id].previewCss }}
                        />
                        <div className="mt-1 text-[10px] font-semibold text-slate-600">{bg.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Smart Zoom Mode */}
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.zoomMode}
                  </label>
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                    {(['full', 'focus', 'tight'] as ZoomMode[]).map((zm) => (
                      <button
                        key={zm}
                        onClick={() =>
                          updateActiveGuide({
                            style: { ...activeGuide.style, zoomMode: zm },
                          })
                        }
                        className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                          activeGuide.style.zoomMode === zm
                            ? 'bg-white text-indigo-700 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {zm === 'full' ? t.zoomFull : zm === 'focus' ? t.zoomFocus : t.zoomTight}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-2.5">
                  {[
                    {
                      label: t.spotlight,
                      val: activeGuide.style.spotlight,
                      set: (v: boolean) =>
                        updateActiveGuide({ style: { ...activeGuide.style, spotlight: v } }),
                    },
                    {
                      label: t.browserFrame,
                      val: activeGuide.style.browserFrame,
                      set: (v: boolean) =>
                        updateActiveGuide({ style: { ...activeGuide.style, browserFrame: v } }),
                    },
                    {
                      label: t.dropShadow,
                      val: activeGuide.style.shadow,
                      set: (v: boolean) =>
                        updateActiveGuide({ style: { ...activeGuide.style, shadow: v } }),
                    },
                    {
                      label: t.stepBadge,
                      val: activeGuide.style.showStepBadge,
                      set: (v: boolean) =>
                        updateActiveGuide({ style: { ...activeGuide.style, showStepBadge: v } }),
                    },
                  ].map((item) => (
                    <label
                      key={item.label}
                      className="flex cursor-pointer items-center justify-between text-xs font-semibold text-slate-700"
                    >
                      <span>{item.label}</span>
                      <button
                        type="button"
                        onClick={() => item.set(!item.val)}
                        className={`relative h-5 w-9 rounded-full transition ${
                          item.val ? 'bg-indigo-600' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                            item.val ? 'left-4' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </label>
                  ))}
                </div>

                {/* Sliders */}
                <div className="space-y-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>{t.padding}</span>
                      <span>{activeGuide.style.padding}px</span>
                    </div>
                    <input
                      type="range"
                      min={16}
                      max={96}
                      value={activeGuide.style.padding}
                      onChange={(e) =>
                        updateActiveGuide({
                          style: { ...activeGuide.style, padding: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-indigo-600"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>{t.borderRadius}</span>
                      <span>{activeGuide.style.borderRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      value={activeGuide.style.borderRadius}
                      onChange={(e) =>
                        updateActiveGuide({
                          style: { ...activeGuide.style, borderRadius: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-indigo-600"
                    />
                  </div>
                  {activeGuide.style.spotlight && (
                    <div>
                      <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                        <span>{t.spotlightOpacity}</span>
                        <span>{Math.round(activeGuide.style.spotlightOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={75}
                        value={Math.round(activeGuide.style.spotlightOpacity * 100)}
                        onChange={(e) =>
                          updateActiveGuide({
                            style: {
                              ...activeGuide.style,
                              spotlightOpacity: Number(e.target.value) / 100,
                            },
                          })
                        }
                        className="w-full accent-indigo-600"
                      />
                    </div>
                  )}
                </div>

                {/* Accent swatches */}
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.accentColor}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        onClick={() =>
                          updateActiveGuide({
                            style: { ...activeGuide.style, accentColor: hex },
                          })
                        }
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          activeGuide.style.accentColor === hex
                            ? 'scale-110 border-slate-900'
                            : 'border-white shadow'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* White-Label */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{t.whiteLabel}</span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                      <Crown className="h-2.5 w-2.5" />
                      PRO
                    </span>
                  </div>
                  <label className="mt-2.5 flex cursor-pointer items-center justify-between text-xs text-slate-600">
                    <span>{t.hideWatermark}</span>
                    <input
                      type="checkbox"
                      checked={activeGuide.brand.hideWatermark}
                      onChange={(e) => {
                        if (!license.isPro) {
                          setShowLicense(true);
                          return;
                        }
                        updateActiveGuide({
                          brand: { ...activeGuide.brand, hideWatermark: e.target.checked },
                        });
                      }}
                      className="h-4 w-4 accent-indigo-600"
                    />
                  </label>
                  {activeGuide.brand.hideWatermark && (
                    <input
                      value={activeGuide.brand.brandName}
                      onChange={(e) =>
                        updateActiveGuide({
                          brand: { ...activeGuide.brand, brandName: e.target.value },
                        })
                      }
                      placeholder={t.brandName}
                      className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  )}
                </div>
              </>
            )}

            {inspectorTab === 'privacy' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    {t.privacyShieldTitle}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/80">
                    {t.privacyShieldDesc}
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    { key: 'passwords', label: t.detectPasswords },
                    { key: 'emails', label: t.detectEmails },
                    { key: 'phones', label: t.detectPhones },
                    { key: 'cards', label: t.detectCards },
                    { key: 'apiKeys', label: t.detectApiKeys },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-center justify-between text-xs font-medium text-slate-700"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(settings.privacy[item.key as keyof typeof settings.privacy])}
                        onChange={(e) => void updatePrivacy({ [item.key]: e.target.checked })}
                        className="h-4 w-4 accent-emerald-600"
                      />
                    </label>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.blurStyle}
                  </label>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                    {(['gaussian', 'mosaic'] as const).map((bs) => (
                      <button
                        key={bs}
                        onClick={() => void updatePrivacy({ blurStyle: bs })}
                        className={`rounded-lg py-1.5 text-xs font-semibold ${
                          settings.privacy.blurStyle === bs
                            ? 'bg-white text-indigo-700 shadow-sm'
                            : 'text-slate-500'
                        }`}
                      >
                        {bs === 'gaussian' ? t.gaussian : t.mosaic}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                    <span>{t.blurIntensity}</span>
                    <span>{settings.privacy.blurIntensity}px</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={28}
                    value={settings.privacy.blurIntensity}
                    onChange={(e) => void updatePrivacy({ blurIntensity: Number(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.customRegex}
                  </label>
                  <input
                    value={settings.privacy.customRegex}
                    onChange={(e) => void updatePrivacy({ customRegex: e.target.value })}
                    placeholder="e.g. ORD-\d{8}"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                <button
                  onClick={syncBlurStyleToCurrentStep}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {t.scanNow}
                </button>
              </div>
            )}

            {inspectorTab === 'ai' && (
              <div className="space-y-3.5">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                      <Wand2 className="h-3.5 w-3.5 text-indigo-600" />
                      {t.aiTitle}
                    </span>
                    <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                      PRO
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-indigo-800/80">{t.aiSubtitle}</p>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.aiProvider}
                  </label>
                  <select
                    value={aiConfig.provider}
                    onChange={(e) => {
                      const p = e.target.value as AIProvider;
                      const preset = AI_PROVIDER_PRESETS[p];
                      const next = { ...aiConfig, provider: p, baseUrl: preset.baseUrl, model: preset.model };
                      setAiConfig(next);
                      void saveAIConfig(next);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium"
                  >
                    {Object.entries(AI_PROVIDER_PRESETS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.aiApiKey}
                  </label>
                  <input
                    type="password"
                    value={aiConfig.apiKey}
                    onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
                    placeholder="sk-..."
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.aiBaseUrl}
                  </label>
                  <input
                    value={aiConfig.baseUrl}
                    onChange={(e) => setAiConfig({ ...aiConfig, baseUrl: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.aiModel}
                  </label>
                  <input
                    value={aiConfig.model}
                    onChange={(e) => setAiConfig({ ...aiConfig, model: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {t.aiTone}
                  </label>
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                    {(['concise', 'friendly', 'enterprise'] as const).map((tone) => (
                      <button
                        key={tone}
                        onClick={() => setAiConfig({ ...aiConfig, tone })}
                        className={`rounded-lg py-1.5 text-[10px] font-bold ${
                          aiConfig.tone === tone ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'
                        }`}
                      >
                        {tone === 'concise'
                          ? t.toneConcise
                          : tone === 'friendly'
                            ? t.toneFriendly
                            : t.toneEnterprise}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => void handleRunAI('polish')}
                  disabled={aiBusy}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  {aiBusy ? '…' : t.polishGuide}
                </button>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => void handleRunAI('translate', 'English')}
                    disabled={aiBusy}
                    className="rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.translateToEn}
                  </button>
                  <button
                    onClick={() => void handleRunAI('translate', 'Simplified Chinese')}
                    disabled={aiBusy}
                    className="rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.translateToZh}
                  </button>
                  <button
                    onClick={() => void handleRunAI('translate', 'Japanese')}
                    disabled={aiBusy}
                    className="rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.translateToJa}
                  </button>
                  <button
                    onClick={() => void handleRunAI('translate', 'Spanish')}
                    disabled={aiBusy}
                    className="rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.translateToEs}
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Modals */}
      {showExport && activeGuide && (
        <ExportModal
          guide={activeGuide}
          license={license}
          t={t}
          onClose={() => setShowExport(false)}
          onOpenLicense={() => {
            setShowExport(false);
            setShowLicense(true);
          }}
        />
      )}

      {showLicense && (
        <LicenseModal
          license={license}
          lang={settings.language}
          t={t}
          onUpdateLicense={(st) => void handleLicenseUpdate(st)}
          onClose={() => setShowLicense(false)}
        />
      )}

      {showDemo && activeGuide && (
        <DemoPreviewModal guide={activeGuide} t={t} onClose={() => setShowDemo(false)} />
      )}
    </div>
  );
}
