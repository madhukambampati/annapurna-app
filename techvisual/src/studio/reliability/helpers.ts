import type { Control, Question } from '../types'

export const percent = (rate: number | null) => rate === null ? 'Not assessed' :
  (rate > 0 && rate < 0.00005 ? '<0.01%' : rate < 1 && rate > 0.99995 ? '>99.99%' : (rate * 100).toFixed(2) + '%')
export const bar = (label: string, value: number, max = 1) => ({ label, value: Number(value.toFixed(4)), max })
export const slider = (key: string, label: string, min: number, max: number, unit: string, step = 1): Control =>
  ({ key, label, min, max, step, unit })
export const choose = (key: string, label: string, ...options: string[]): Control => ({ key, label, options })
export const check = (prompt: string, options: Question['options'], answer: number, feedback: Question['feedback']): Question =>
  ({ prompt, options, answer, feedback })

export const sre: [string,string] = ['Google SRE · Monitoring distributed systems', 'https://sre.google/sre-book/monitoring-distributed-systems/']
export const nist: [string,string] = ['NIST · Confidence limits for a proportion', 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm']
export const trace: [string,string] = ['OpenTelemetry · Traces and spans', 'https://opentelemetry.io/docs/concepts/signals/traces/']
export const classificationSource: [string,string] = ['scikit-learn · Classification metrics', 'https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics']
export const evalSource: [string,string] = ['τ-bench · Repeated trials on tool-using agents', 'https://arxiv.org/abs/2406.12045']
