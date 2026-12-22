import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Instrument } from './Instrument'
import { diagnosis } from './retrieval'
import { verification } from './state'
import { selection } from './models'
import type { Experiment, Values } from '../types'

const show = (model:Experiment, input:Values, index:number) =>
  <Instrument model={model} input={input} frame={model.run(input).frames[index]!} index={index}/>

it('keeps later evidence hidden on rewind and exposes the precise lost stage as text',()=>{
  const {rerender} = render(show(diagnosis, diagnosis.broken, 0))
  expect(screen.getAllByText('Waiting')).toHaveLength(5)
  rerender(show(diagnosis, diagnosis.broken, 3))
  expect(screen.getAllByText('Present')).toHaveLength(4)
  expect(within(screen.getByText('Context').closest('li')!).getByText('Missing')).toBeInTheDocument()
  rerender(show(diagnosis, diagnosis.fixed, 4))
  expect(screen.getByText('Cited')).toBeInTheDocument()
  rerender(show(diagnosis, {...diagnosis.initial,fault:8}, 4))
  expect(screen.getByText('Misquoted')).toBeInTheDocument()
  rerender(show(diagnosis, diagnosis.broken, 1))
  expect(screen.getAllByText('Waiting')).toHaveLength(4)
})

it('shows the difference between an absent receipt, a repeated delivery and reconciliation',()=>{
  const {rerender} = render(show(verification, verification.broken, 2))
  expect(screen.getAllByText('Delivery unknown')).toHaveLength(2)
  expect(screen.queryByText('0 notices')).not.toBeInTheDocument()
  rerender(show(verification, verification.broken, 4))
  expect(screen.getByText('2 notices')).toBeInTheDocument()
  expect(screen.getByText('Check mismatch')).toBeInTheDocument()
  rerender(show(verification, verification.fixed, 4))
  expect(screen.getByText('1 notice')).toBeInTheDocument()
  expect(screen.getAllByText('Matches request')).toHaveLength(2)
  rerender(show(verification, {...verification.fixed,fault:4}, 5))
  expect(screen.getByText('1 notice')).toBeInTheDocument()
  expect(screen.getAllByText('Matches request')).toHaveLength(2)
  rerender(show(selection, selection.initial, 0))
  expect(screen.queryByRole('figure')).not.toBeInTheDocument()
})
