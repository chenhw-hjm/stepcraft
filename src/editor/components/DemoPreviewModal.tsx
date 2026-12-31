import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { Guide } from '../../shared/types';
import { Dict } from '../../shared/i18n';
import {
  RenderedDemoStep,
  renderGuideForInteractiveHtml,
} from '../../shared/exporters/interactiveHtmlExporter';

interface DemoPreviewModalProps {
  guide: Guide;
  t: Dict;
  onClose: () => void;
}

export function DemoPreviewModal({ guide, t, onClose }: DemoPreviewModalProps) {
  const [steps, setSteps] = useState<RenderedDemoStep[]>([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const rendered = await renderGuideForInteractiveHtml(guide);
      if (!cancelled) setSteps(rendered);
    })();
    return () => {
      cancelled = true;
    };
  }, [guide]);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % steps.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [playing, steps.length]);

  const current = steps[idx];
  const progress = steps.length ? ((idx + 1) / steps.length) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 p-4 backdrop-blur-md">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between pb-3 text-white">
        <div>
          <h2 className="text-base font-bold">{guide.title}</h2>
          <p className="text-xs text-slate-400">
            {t.previewDemo} · {idx + 1} / {Math.max(1, steps.length)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/20"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? t.demoModeStop : t.demoModePlay}
          </button>
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 hover:bg-white/20"
            aria-label={t.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="mx-auto h-1.5 w-full max-w-5xl overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-4">
        {!current ? (
          <div className="text-sm text-slate-300">Rendering interactive frames…</div>
        ) : (
          <div className="relative w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
            <img src={current.imageDataUrl} alt={current.title} className="block max-h-[64vh] w-full object-contain" />
            {current.hotspot && (
              <button
                onClick={() => setIdx((i) => (i + 1) % steps.length)}
                className="group absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${current.hotspot.leftPct}%`, top: `${current.hotspot.topPct}%` }}
              >
                <span className="hotspot-pulse absolute left-1/2 top-1/2 h-11 w-11 rounded-full border-2 border-indigo-400" />
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-xs font-extrabold text-white shadow-xl transition group-hover:scale-110">
                  {current.order}
                </span>
                <span className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-950/95 px-3 py-1.5 text-xs font-semibold text-white shadow-xl">
                  {current.hotspot.label}
                </span>
              </button>
            )}
          </div>
        )}
      </main>

      {current && (
        <footer className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/80 px-5 py-3 text-white">
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">
              {current.order}. {current.title}
            </div>
            {current.description && (
              <div className="truncate text-xs text-slate-400">{current.description}</div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setIdx((i) => (i - 1 + steps.length) % steps.length)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
              {t.prev}
            </button>
            <button
              onClick={() => setIdx((i) => (i + 1) % steps.length)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold hover:bg-indigo-500"
            >
              {idx === steps.length - 1 ? t.finishDemo : t.next}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
