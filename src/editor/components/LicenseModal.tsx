import { useState } from 'react';
import { CheckCircle2, Crown, KeyRound, X } from 'lucide-react';
import { LicenseState } from '../../shared/types';
import { Dict } from '../../shared/i18n';
import { DEMO_PRO_KEY, PRO_FEATURE_LIST, activateLicenseKey } from '../../shared/license';

interface LicenseModalProps {
  license: LicenseState;
  lang: 'en' | 'zh-CN';
  t: Dict;
  onUpdateLicense: (state: LicenseState) => void;
  onClose: () => void;
}

export function LicenseModal({ license, lang, t, onUpdateLicense, onClose }: LicenseModalProps) {
  const [keyInput, setKeyInput] = useState(license.key || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleActivate = async () => {
    setBusy(true);
    setError(null);
    const res = await activateLicenseKey(keyInput);
    setBusy(false);
    if (res.ok && res.state) {
      onUpdateLicense(res.state);
    } else {
      setError(res.error || 'Activation failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="relative bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 px-6 py-5 text-white">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-indigo-200 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/30">
            <Crown className="h-3.5 w-3.5" />
            StepCraft Pro
          </div>
          <h2 className="mt-2.5 text-xl font-bold">{t.licenseTitle}</h2>
          <p className="mt-1 text-xs text-indigo-200">{t.licenseSubtitle}</p>
        </div>

        <div className="p-6">
          <ul className="space-y-2">
            {PRO_FEATURE_LIST.map((f) => (
              <li key={f.id} className="flex items-start gap-2.5 text-xs text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>{lang === 'zh-CN' ? f.zh : f.en}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            {license.isPro ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {t.licenseActive}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500">{license.key}</div>
                </div>
                <button
                  onClick={() => onUpdateLicense({ isPro: false })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {t.deactivate}
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      placeholder={t.licenseKeyPlaceholder}
                      className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-mono focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <button
                    onClick={handleActivate}
                    disabled={busy}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    {busy ? '…' : t.activate}
                  </button>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{t.demoKeyHint}</span>
                  <button
                    onClick={() => setKeyInput(DEMO_PRO_KEY)}
                    className="rounded bg-indigo-50 px-2 py-0.5 font-mono font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    {DEMO_PRO_KEY}
                  </button>
                </div>
              </>
            )}
            {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
