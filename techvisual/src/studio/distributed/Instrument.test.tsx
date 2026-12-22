import { render, screen, cleanup, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import type { Experiment, Values } from '../types'
import { payment } from './payments'
import { counts } from './counts'
import { breaker, retries } from './resilience'
import { Instrument } from './Instrument'

afterEach(cleanup)

const at = (model: Experiment, input: Values, index: number) => {
  const { frames } = model.run(input)
  const i = index < 0 ? frames.length - 1 : index
  return <Instrument model={model} input={input} frame={frames[i]!} index={i} />
}

it('reveals the lost reply and duplicate only once they occur and rewinds without stale entries', () => {
  const { rerender } = render(at(payment, payment.broken, 5))
  const ledger = within(screen.getByRole('table', { name: /payment ledger/ }))
  expect(ledger.getByText('L1 saved')).toBeVisible()
  expect(ledger.queryByText('Timeout')).toBeNull()
  rerender(at(payment, payment.broken, -1))
  expect(ledger.getByText('Timeout')).toBeVisible()
  expect(ledger.getByText('L2 saved')).toBeVisible()
  expect(ledger.getByText('$200')).toBeVisible()
  rerender(at(payment, payment.broken, 0))
  expect(ledger.queryByText('Timeout')).toBeNull()
  expect(ledger.getByText('No requests sent')).toBeVisible()
  rerender(at(payment, payment.fixed, -1))
  expect(ledger.getByText('L1 reused')).toBeVisible()
  expect(ledger.getByText('$100')).toBeVisible()
})

it('names blank strings and distinguishes current, scanned and pending SQL records', () => {
  const { rerender } = render(at(counts, counts.initial, 3))
  expect(screen.getByRole('row', { name: /NULL Read/ })).toBeVisible()
  expect(screen.getByRole('row', { name: /empty Reading/ })).toBeVisible()
  expect(screen.getAllByText('Waiting')).toHaveLength(2)
  rerender(at(counts, { ...counts.initial, data: 3 }, 0))
  expect(screen.getByText(/table is empty/)).toBeVisible()
})

it('shows elapsed time and completed HTTP attempts only', () => {
  const { rerender } = render(at(retries, retries.fixed, 2))
  expect(screen.getByText(/150 of 1,000/)).toBeVisible()
  expect(screen.getByText(/0–50 ms/)).toBeVisible()
  expect(screen.queryByText(/200 OK/)).toBeNull()
  rerender(at(retries, retries.fixed, -1))
  expect(screen.getByText(/400–520 ms · 200 OK/)).toBeVisible()
  rerender(at(breaker, breaker.initial, 0))
  expect(screen.queryByRole('figure')).toBeNull()
})
