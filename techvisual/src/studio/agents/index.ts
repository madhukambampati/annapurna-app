import type { Experiment } from '../types'
import { selection } from './models'
import { hybrid, diagnosis } from './retrieval'
import { claims } from './claims'
import { execution, toolCalling } from './execution'
import { approvalGates, verification } from './state'
import { loopRecovery, orchestration } from './coordination'

export const experiments: Experiment[] = [
  selection, hybrid, diagnosis, claims, execution, toolCalling, approvalGates, verification, loopRecovery, orchestration,
]
