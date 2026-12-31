import { useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  Printer,
  X,
} from 'lucide-react';
import { Guide, LicenseState } from '../../shared/types';
import { Dict } from '../../shared/i18n';
import { hasFeature, ProFeature } from '../../shared/license';
import { buildRichHtmlForClipboard, exportMarkdownZip } from '../../shared/exporters/markdownExporter';
import { exportInteractiveHtml } from '../../shared/exporters/interactiveHtmlExporter';
import { exportLongPosterPng } from '../../shared/exporters/longPosterExporter';
import { openPrintPdfView } from '../../shared/exporters/pdfExporter';
import { serializeGuidePackage } from '../../shared/exporters/packageExporter';

interface ExportModalProps {
  guide: Guide;
  license: LicenseState;
  t: Dict;
  onClose: () => void;
  onOpenLicense: () => void;
}

function triggerDownload(blobOrUrl: Blob | string, filename: string) {
  const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof blobOrUrl !== 'string') {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function slug(s: string): string {
  return (s || 'stepcraft-guide')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'stepcraft-guide';
}

export function ExportModal({ guide, license, t, onClose, onOpenLicense }: ExportModalProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAction = async (id: string, proFeature: ProFeature | null, fn: () => Promise<void>) => {
    setError(null);
    if (proFeature && !hasFeature(license, proFeature)) {
      onOpenLicense();
      return;
    }
    setBusyId(id);
    try {
      await fn();
      setDoneId(id);
      setTimeout(() => setDoneId(null), 2200);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyId(null);
    }
  };

  const base = slug(guide.title);

  const items = [
    {
      id: 'markdown',
      title: t.exportMarkdown,
      desc: t.exportMarkdownDesc,
      icon: <FileText className="h-5 w-5" />,
      color: 'bg-indigo-50 text-indigo-600',
      actionLabel: t.download,
      pro: null as ProFeature | null,
      run: async () => {
        const blob = await exportMarkdownZip(guide);
        triggerDownload(blob, `${base}-markdown.zip`);
      },
    },
    {
      id: 'rich',
      title: t.exportRichHtml,
      desc: t.exportRichHtmlDesc,
      icon: <Copy className="h-5 w-5" />,
      color: 'bg-sky-50 text-sky-600',
      actionLabel: t.copy,
      pro: null as ProFeature | null,
      run: async () => {
        const { html, text } = await buildRichHtmlForClipboard(guide);
        if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
          await navigator.clipboard.write([
            new ClipboardItem({
              'text/html': new Blob([html], { type: 'text/html' }),
              'text/plain': new Blob([text], { type: 'text/plain' }),
            }),
          ]);
        } else {
          await navigator.clipboard.writeText(text);
        }
      },
    },
    {
      id: 'interactive',
      title: t.exportInteractiveHtml,
      desc: t.exportInteractiveHtmlDesc,
      icon: <FileCode2 className="h-5 w-5" />,
      color: 'bg-violet-50 text-violet-600',
      actionLabel: t.download,
      pro: 'interactive_demo_html' as ProFeature,
      run: async () => {
        const html = await exportInteractiveHtml(guide);
        triggerDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), `${base}-interactive-demo.html`);
      },
    },
    {
      id: 'poster',
      title: t.exportPoster,
      desc: t.exportPosterDesc,
      icon: <ImageIcon className="h-5 w-5" />,
      color: 'bg-pink-50 text-pink-600',
      actionLabel: t.download,
      pro: 'long_poster_png' as ProFeature,
      run: async () => {
        const dataUrl = await exportLongPosterPng(guide);
        triggerDownload(dataUrl, `${base}-poster.png`);
      },
    },
    {
      id: 'pdf',
      title: t.exportPdf,
      desc: t.exportPdfDesc,
      icon: <Printer className="h-5 w-5" />,
      color: 'bg-emerald-50 text-emerald-600',
      actionLabel: t.openPrint,
      pro: null as ProFeature | null,
      run: async () => {
        await openPrintPdfView(guide);
      },
    },
    {
      id: 'json',
      title: t.exportJson,
      desc: t.exportJsonDesc,
      icon: <FileJson className="h-5 w-5" />,
      color: 'bg-amber-50 text-amber-600',
      actionLabel: t.download,
      pro: null as ProFeature | null,
      run: async () => {
        const raw = serializeGuidePackage(guide);
        triggerDownload(new Blob([raw], { type: 'application/json' }), `${base}.stepcraft.json`);
      },
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t.exportTitle}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{t.exportSubtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-2">
          {items.map((item) => {
            const locked = item.pro && !hasFeature(license, item.pro);
            const isBusy = busyId === item.id;
            const isDone = doneId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                      {item.icon}
                    </div>
                    {item.pro ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                        <Crown className="h-2.5 w-2.5" />
                        {t.proBadge}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                        {t.freeBadge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                </div>

                <button
                  onClick={() => void runAction(item.id, item.pro, item.run)}
                  disabled={isBusy}
                  className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    locked
                      ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 ring-1 ring-amber-200'
                      : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white hover:bg-indigo-600'
                  }`}
                >
                  {isDone ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      {t.copied}
                    </>
                  ) : locked ? (
                    <>
                      <Crown className="h-3.5 w-3.5" />
                      {t.proOnlyUnlock}
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      {isBusy ? '…' : item.actionLabel}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mx-6 mb-4 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
