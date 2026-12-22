import type { Control, Experiment, Frame, Reading, Values } from '../types'

export const choice = (key: string, label: string, ...options: string[]): Control => ({ key, label, options })
export const stage = (actor: string, action: string, why: string, state: Reading, extra: Partial<Frame> = {}): Frame =>
  ({ actor, action, why, state, ...extra })
export const bars = (max: number, series: Record<string, number>) =>
  Object.entries(series).map(([label, value]) => ({ label, value, max }))
export const tone = (pass: boolean) => pass ? 'ok' : 'error'
export const pct = (count: number, total: number) => total ? `${+(100 * count / total).toFixed(2)}%` : 'Not assessed'

// Validate before enumerating cases. No code, filenames or data from the user's device enter the model.
export function model(experiment: Experiment): Experiment {
  const run = (v: Values) => {
    for (const control of experiment.controls) {
      const value = v[control.key]!
      const min = control.min ?? 0
      const max = control.options ? control.options.length - 1 : control.max!
      if (!Number.isSafeInteger(value) || value < min || value > max || (value - min) % (control.step ?? 1)) {
        throw new RangeError(`Invalid setting for ${control.label}`)
      }
    }
    return experiment.run(v)
  }
  return { ...experiment, run }
}
