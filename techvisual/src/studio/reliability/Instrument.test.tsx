import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Instrument } from './Instrument'
import { pass, streak } from './probability'
import { confusion, threshold } from './classification'
import { scope, search } from './fundamentals'
import type { Experiment, Values } from '../types'

function view(model: Experiment, input: Values, index: number) {
  const frame = model.run(input).frames[index]!
  return <Instrument model={model} input={input} frame={frame} index={index} />
}

describe('Step-specific instruments', () => {
  it('reveals only visited attempts and rewinds without stale chart points', () => {
    const {rerender} = render(view(pass,pass.initial,0))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('1 of 3 attempts')
    rerender(view(pass,pass.initial,2))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('98.44%. Every attempt wins 42.19%')
    rerender(view(pass,pass.initial,0))
    expect(screen.queryByText(/42.19%/)).toBeNull()
    rerender(view(streak,streak.broken,4))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('75.00%. Every attempt wins 75.00%')
  })
  it('keeps false alarms distinct from misses and advances the decision frontier', () => {
    const {rerender} = render(view(confusion,confusion.fixed,2))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('5 flagged and 0 missed')
    rerender(view(threshold,threshold.initial,6))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('score 44. Allowed')
    rerender(view(threshold,threshold.fixed,6))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('score 44. Flagged')
  })
  it('exposes memory bindings, old output and the two search probes to assistive technology', () => {
    const trace = scope.run(scope.fixed)
    const line = trace.frames.findIndex(f=>f.action==='Return 15')
    const {rerender} = render(view(scope,scope.fixed,line))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Outer total 10. Local total 15. Printed output 10.')
    rerender(view(search,search.fixed,1))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Linear at 1. Binary at 4.')
  })
})
