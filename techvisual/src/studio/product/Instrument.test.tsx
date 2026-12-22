import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { Instrument } from './Instrument'
import { onboarding, funnel } from './experience'
import { scan } from './security'
import { design } from './quality'
import type { Experiment } from '../types'

afterEach(cleanup)

function visual(model: Experiment, index: number, input = model.broken) {
  return <Instrument model={model} input={input} index={index} frame={model.run(input).frames[index]!}/>
}

it('rewinds visitor outcomes without revealing future decisions', () => {
  const view = render(visual(onboarding, 2))
  expect(screen.getAllByText('Blocked')).toHaveLength(2)
  expect(screen.getAllByText('Waiting')).toHaveLength(3)
  view.rerender(visual(onboarding, 0, onboarding.fixed))
  expect(screen.getByText('Try a sample')).toBeInTheDocument()
  expect(screen.getAllByText('Waiting')).toHaveLength(5)
  view.rerender(visual(onboarding, 5, onboarding.fixed))
  expect(screen.getAllByText('Activated')).toHaveLength(5)
})

it('plots counts from the verified ledger and distinguishes the faulty reported rate', () => {
  const view = render(visual(funnel, 0))
  expect(screen.getAllByText('Pending')).toHaveLength(4)
  view.rerender(visual(funnel, 2))
  expect(screen.getByText('1700')).toBeInTheDocument()
  expect(screen.getByText(/42.5% reported, 34% verified/)).toBeInTheDocument()
  view.rerender(visual(funnel, 3, funnel.fixed))
  expect(screen.getByText('800')).toBeInTheDocument()
})

it('reveals skipped risks only at the end and renders nothing on unrelated modules', () => {
  const view = render(visual(scan, 0))
  expect(screen.getAllByText('Waiting')).toHaveLength(3)
  expect(screen.queryByText(/· Present/)).not.toBeInTheDocument()
  view.rerender(visual(scan, 4))
  expect(screen.getAllByText('Unchecked')).toHaveLength(3)
  expect(screen.getAllByText(/· Present/)).toHaveLength(3)
  view.rerender(visual(scan, 4, scan.fixed))
  expect(screen.getAllByText('Clear')).toHaveLength(4)
  view.rerender(visual(design, 0))
  expect(view.container).toBeEmptyDOMElement()
})
