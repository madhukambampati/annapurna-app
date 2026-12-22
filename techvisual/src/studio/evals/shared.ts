import type { Frame, Reading } from '../types';

export const pass = (yes: boolean) => yes ? 'Pass' : 'Fail';
export const rate = (n: number, total: number) => total === 0 ? 'Not assessed' : `${+(n / total * 100).toFixed(2)}%`;
export const frame = (actor: string, action: string, why: string, state: Reading, detail: Partial<Frame> = {}): Frame =>
  ({ actor, action, why, state, ...detail });

export const sources = {
  eval: ['OpenAI · Evaluation best practices', 'https://platform.openai.com/docs/guides/evaluation-best-practices'],
  agent: ['Anthropic · Demystifying evals for AI agents', 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents'],
  judge: ['Zheng et al. · Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena', 'https://arxiv.org/abs/2306.05685'],
  monitor: ['Google SRE · Monitoring distributed systems', 'https://sre.google/sre-book/monitoring-distributed-systems/'],
  release: ['Google SRE · Canarying releases', 'https://sre.google/workbook/canarying-releases/'],
  ml: ['Google Cloud · Continuous delivery and automation pipelines in ML', 'https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning'],
  gov: ['NIST · AI Risk Management Framework', 'https://www.nist.gov/itl/ai-risk-management-framework'],
  ci: ['GitHub · Events that trigger workflows', 'https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows'],
} satisfies Record<string, [string, string]>;
