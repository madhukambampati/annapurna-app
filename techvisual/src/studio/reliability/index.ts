import type { Experiment } from '../types'
import { agent, tokens } from './agent'
import { confusion, threshold } from './classification'
import { scope, search } from './fundamentals'
import { dashboard, distributed } from './observability'
import { budgets, faults, incident } from './operations'
import { pass, streak, uncertainty } from './probability'

export const experiments: Experiment[] = [
  scope, search, pass, streak, uncertainty, confusion, threshold,
  budgets, dashboard, distributed, agent, tokens, faults, incident
]
