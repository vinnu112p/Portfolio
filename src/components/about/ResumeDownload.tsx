import { useEffect, useState } from 'react';
import { ASSETS } from '../../lib/assetsConfig';
import { localMedia } from '../../lib/media';
import './ResumeDownload.css';

const labels = {
  idle: 'Download resume',
  loading: 'Downloading…',
  started: 'Download started',
  error: 'Retry download',
};

async function fetchPdf(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) {
    throw new Error('Résumé unavailable');
  }
  return response.blob();
}

export function ResumeDownload() {
  const [state, setState] = useState<keyof typeof labels>('idle');
  const busy = state === 'loading' || state === 'started';

  useEffect(() => {
    if (state !== 'started') return;
    const timer = window.setTimeout(() => setState('idle'), 2200);
    return () => clearTimeout(timer);
  }, [state]);

  async function download() {
    if (busy) return;
    setState('loading');
    try {
      const pdf = await fetchPdf(ASSETS.resume).catch(() => fetchPdf(localMedia(ASSETS.resume)));
      const link = document.createElement('a');
      const url = URL.createObjectURL(pdf);
      link.href = url;
      link.download = 'RESUME_VINAYAK.pdf';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setState('started');
    } catch {
      setState('error');
    }
  }

  return (
    <button className="resume-btn" type="button" data-state={state} onClick={download}
      aria-disabled={busy} aria-busy={state === 'loading'}>
      <span aria-live="polite">{labels[state]}</span>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <g className="resume-file">
          <path d="M7 3h6l4 4v9H7z M13 3v4h4 M10 10h4 M10 13h2" />
        </g>
        <path className="resume-check" pathLength="1" d="m6 10 4 4 8-9" />
        <path d="M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" />
      </svg>
    </button>
  );
}
