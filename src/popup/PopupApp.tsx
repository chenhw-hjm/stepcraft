import { useEffect, useState } from 'react';
import {
  Circle,
  ExternalLink,
  Focus,
  Globe,
  ShieldCheck,
  Sparkles,
  Square,
  FileText,
  Crown,
} from 'lucide-react';
import {
  getLicenseState,
  getRecordingSession,
  getSettings,
  listGuides,
  saveSettings,
} from '../shared/db';
import { fmt, getDict } from '../shared/i18n';
import {
  AppSettings,
  DEFAULT_APP_SETTINGS,
  DEFAULT_RECORDING_SESSION,
  Guide,
  LicenseState,
  RecordingSession,
} from '../shared/types';

function isExtensionRuntime(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.runtime?.sendMessage);
}

export function PopupApp() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [session, setSession] = useState<RecordingSession>(DEFAULT_RECORDING_SESSION);
  const [license, setLicense] = useState<LicenseState>({ isPro: false });
  const [guides, setGuides] = useState<Guide[]>([]);
  const [busy, setBusy] = useState(false);

  const t = getDict(settings.language);

  useEffect(() => {
    void (async () => {
      const [s, sess, lic, list] = await Promise.all([
        getSettings(),
        getRecordingSession(),
        getLicenseState(),
        listGuides(),
      ]);
      setSettings(s);
      setSession(sess);
      setLicense(lic);
      setGuides(list.slice(0, 4));
    })();
  }, []);

  const toggleLanguage = async () => {
    const next: AppSettings = {
      ...settings,
      language: settings.language === 'zh-CN' ? 'en' : 'zh-CN',
    };
    setSettings(next);
    await saveSettings(next);
  };

  const togglePrivacy = async () => {
    const next: AppSettings = {
      ...settings,
      privacy: { ...settings.privacy, enabled: !settings.privacy.enabled },
    };
    setSettings(next);
    await saveSettings(next);
  };

  const toggleSmartZoom = async () => {
    const next: AppSettings = { ...settings, autoSmartZoom: !settings.autoSmartZoom };
    setSettings(next);
    await saveSettings(next);
  };

  const openStudio = (guideId?: string) => {
    if (isExtensionRuntime()) {
      chrome.runtime.sendMessage({ type: 'OPEN_STUDIO', guideId });
      window.close();
      return;
    }
    const target = guideId ? `./editor.html?guideId=${encodeURIComponent(guideId)}` : './editor.html';
    window.open(target, '_blank');
  };

  const handleRecordToggle = async () => {
    setBusy(true);
    try {
      if (isExtensionRuntime()) {
        if (session.active) {
          chrome.runtime.sendMessage({ type: 'STOP_RECORDING', openEditor: true }, () => {
            window.close();
          });
        } else {
          chrome.runtime.sendMessage({ type: 'START_RECORDING' }, () => {
            window.close();
          });
        }
      } else {
        openStudio();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-[360px] bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 px-4 pt-4 pb-5 text-white">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-fuchsia-500/25 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="./icons/logo.svg" alt="StepCraft" className="h-9 w-9 rounded-xl shadow-lg" />
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-[15px] font-bold tracking-tight">{t.appName}</h1>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    license.isPro
                      ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40'
                      : 'bg-white/15 text-indigo-100'
                  }`}
                >
                  {license.isPro && <Crown className="h-2.5 w-2.5" />}
                  {license.isPro ? t.proBadge : t.freeBadge}
                </span>
              </div>
              <p className="text-[11px] text-indigo-200/90">{t.tagline}</p>
            </div>
          </div>
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20 transition"
          >
            <Globe className="h-3 w-3" />
            {settings.language === 'zh-CN' ? 'EN' : '中文'}
          </button>
        </div>

        {/* Primary CTA */}
        <button
          onClick={handleRecordToggle}
          disabled={busy}
          className={`relative mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold shadow-lg transition active:scale-[0.98] ${
            session.active
              ? 'bg-rose-500 text-white hover:bg-rose-600'
              : 'bg-white text-indigo-700 hover:bg-indigo-50'
          }`}
        >
          {session.active ? (
            <>
              <Square className="h-4 w-4 fill-current" />
              {t.stopRecording} ({session.stepCount})
            </>
          ) : (
            <>
              <Circle className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
              {t.startRecording}
            </>
          )}
        </button>

        {session.active && (
          <div className="mt-2 flex items-center justify-center gap-2 text-[11px] text-rose-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-rose-400" />
            {session.paused ? t.pausedLabel : t.recordingActive} · {fmt(t.stepsCount, { n: session.stepCount })}
          </div>
        )}
      </header>

      {/* Quick Smart Toggles */}
      <section className="px-4 pt-3.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={togglePrivacy}
            className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition ${
              settings.privacy.enabled
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${
                settings.privacy.enabled ? 'text-emerald-600' : 'text-slate-400'
              }`}
            />
            <span className="text-[11px] font-semibold leading-tight">{t.autoPrivacy}</span>
          </button>

          <button
            onClick={toggleSmartZoom}
            className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition ${
              settings.autoSmartZoom
                ? 'border-indigo-200 bg-indigo-50/70 text-indigo-900'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Focus
              className={`h-4 w-4 shrink-0 ${
                settings.autoSmartZoom ? 'text-indigo-600' : 'text-slate-400'
              }`}
            />
            <span className="text-[11px] font-semibold leading-tight">{t.smartZoom}</span>
          </button>
        </div>
      </section>

      {/* Recent Guides */}
      <section className="px-4 pt-4 pb-3">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t.recentGuides}
          </h2>
          <button
            onClick={() => openStudio()}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
          >
            {t.openStudio}
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>

        {guides.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center">
            <Sparkles className="mx-auto mb-1.5 h-5 w-5 text-indigo-500" />
            <p className="text-xs text-slate-500 leading-relaxed">{t.noGuidesYet}</p>
            <button
              onClick={() => openStudio()}
              className="mt-2.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {t.openStudio}
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {guides.map((g) => (
              <button
                key={g.id}
                onClick={() => openStudio(g.id)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-slate-800">{g.title}</div>
                  <div className="text-[11px] text-slate-400">
                    {fmt(t.stepsCount, { n: g.steps.length })}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Footer privacy pledge */}
      <footer className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-[10px] font-medium text-slate-500">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3 w-3 text-emerald-500" />
          {t.localPrivacyBadge}
        </span>
        <span className="text-slate-400">Alt+Shift+R</span>
      </footer>
    </div>
  );
}
