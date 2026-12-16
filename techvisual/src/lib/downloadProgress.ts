import { exportProgress, type Progress } from '../platform/progress/model';

/** Download the current in-memory snapshot, including any unsaved changes. */
export function downloadProgress(progress: Progress) {
  const now = new Date();
  const blob = new Blob([exportProgress(progress, now)], { type: 'application/json' });
  download(blob, `techvisual-progress-${now.toISOString().slice(0, 10)}.json`);
}

/** A damaged record may be arbitrary text. Don't parse it, render it, or
 * suggest that it is a validated JSON export suitable for Import progress. */
export function downloadRawProgress(raw: string) {
  download(new Blob([raw], { type: 'text/plain;charset=utf-8' }), 'techvisual-damaged-progress.txt');
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  try {
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
  } finally {
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
