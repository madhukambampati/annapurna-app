import { exportProgress, type Progress } from '../platform/progress/model';

/** Download the current in-memory snapshot, including any unsaved changes. */
export function downloadProgress(progress: Progress) {
  const now = new Date();
  const blob = new Blob([exportProgress(progress, now)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `techvisual-progress-${now.toISOString().slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
