/** Exact marginals for k attempts. Flip one group coin: copy one outcome to
 * every slot with probability shared, else draw independent Bernoulli trials.
 * The mixture preserves P(success)=p and gives pairwise correlation shared
 * when 0 < p < 1. It models one possible dependency, not all workflows.
 */
export function repeated(p: number, k: number, shared = 0) {
  if (![p, shared].every(x => x >= 0 && x <= 1) || !Number.isInteger(k) || k < 1) throw new RangeError('Invalid trial model')
  const independent = 1 - shared
  return {
    all: shared * p + independent * p ** k,
    any: shared * p + independent * (1 - (1 - p) ** k),
    afterSuccess: p === 0 ? null : shared + independent * p,
    afterFailure: p === 1 ? null : independent * p
  }
}

/** Sampling without replacement from n stored attempts. Sum-free version
 * of C(good,k) / C(n,k) avoids factorial overflow at larger n. */
export function sampleGroup(n: number, good: number, k: number) {
  if (![n, good, k].every(Number.isSafeInteger) || good < 0 || good > n || k < 1 || k > n) throw new RangeError('Invalid sample')
  function fraction(m: number) {
    if (m < k) return 0
    let f = 1
    for (let i = 0; i < k; i++) f *= (m - i) / (n - i)
    return f
  }
  return { all: fraction(good), any: 1 - fraction(n - good) }
}

export function wilson95(good: number, n: number) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(good) || good < 0 || good > n || !n) throw new RangeError('Invalid sample')
  const p = good / n, z = 1.959963984540054
  const center = (p + z * z / (2 * n)) / (1 + z * z / n)
  const radius = z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n) / (1 + z * z / n)
  return { low: good === 0 ? 0 : center - radius, high: good === n ? 1 : center + radius }
}

export function classification(tp: number, fp: number, fn: number, tn: number) {
  if (![tp, fp, fn, tn].every(x => Number.isSafeInteger(x) && x >= 0)) throw new RangeError('Invalid count')
  const rate = (a: number, b: number) => b === 0 ? null : a / b
  return {
    accuracy: rate(tp + tn, tp + tn + fp + fn),
    precision: rate(tp, tp + fp),
    recall: rate(tp, tp + fn),
    f1: rate(2 * tp, 2 * tp + fp + fn)
  }
}

/** Population variance and nearest-rank percentiles of this exact window. */
export function distribution(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  if (!sorted.length) return null
  const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length
  const variance = sorted.reduce((s, x) => s + (x - mean) ** 2, 0) / sorted.length
  const pick = (rank: number) => sorted[Math.ceil(rank * sorted.length / 100) - 1]!
  return { mean, variance, p50: pick(50), p95: pick(95), p99: pick(99) }
}
