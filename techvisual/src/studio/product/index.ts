import type { Experiment } from '../types'
import { onboarding, funnel } from './experience'
import { local } from './privacy'
import { design, doubles } from './quality'
import { access, scan } from './security'

export const experiments: Experiment[] = [onboarding, funnel, local, design, doubles, access, scan]
