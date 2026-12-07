import type { DiagramConfig } from '../../engine';

/**
 * The agent loop for "If it rains tomorrow, remind me to take an umbrella":
 * the model plans, calls the weather tool, reads the result, calls the
 * calendar tool, reads that, and only then answers.
 */
export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 420,
    tallNodes: true,
    nodes: [
      { id: 'user', kind: 'client', x: 100, y: 210, labelKey: 'node.user', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.ready' } },
      { id: 'agent', kind: 'model', x: 360, y: 210, labelKey: 'node.agent', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.thinking', degraded: 'state.done' } },
      { id: 'weather', kind: 'tool', x: 620, y: 80, labelKey: 'node.weather', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.tool' } },
      { id: 'calendar', kind: 'tool', x: 620, y: 340, labelKey: 'node.calendar', noteKey: 'note.idle', stateLabelKeys: { healthy: 'state.tool' } },
    ],
    connectors: [
      { id: 'user-agent', from: 'user', to: 'agent', directed: true },
      { id: 'agent-weather', from: 'agent', to: 'weather', directed: true },
      { id: 'agent-calendar', from: 'agent', to: 'calendar', directed: true },
    ],
    compact: {
      width: 360,
      height: 560,
      positions: {
        user: { x: 180, y: 60 },
        agent: { x: 180, y: 260 },
        weather: { x: 90, y: 490 },
        calendar: { x: 270, y: 490 },
      },
    },
  },
  steps: [
    {
      id: 'goal',
      descriptionKey: 'step.goal', whyKey: 'why.goal',
      activeNodes: ['agent'],
      nodeNotes: { user: 'note.goal' },
      packets: [{ id: 'a1', connectorId: 'user-agent', direction: 'forward', labelKey: 'packet.goal' }],
    },
    { id: 'plan', descriptionKey: 'step.plan', whyKey: 'why.plan', activeNodes: ['agent'], nodeNotes: { user: 'note.goal', agent: 'note.plan' } },
    {
      id: 'callWeather',
      descriptionKey: 'step.callWeather', whyKey: 'why.callWeather',
      activeNodes: ['weather'],
      nodeNotes: { agent: 'note.plan', weather: 'note.weatherCall' },
      packets: [{ id: 'a2', connectorId: 'agent-weather', direction: 'forward', labelKey: 'packet.call' }],
    },
    {
      id: 'observeWeather',
      descriptionKey: 'step.observeWeather', whyKey: 'why.observeWeather',
      activeNodes: ['agent'],
      nodeNotes: { weather: 'note.weatherResult', agent: 'note.rainLikely' },
      packets: [{ id: 'a3', connectorId: 'agent-weather', direction: 'reverse', tone: 'response', labelKey: 'packet.result' }],
    },
    {
      id: 'callCalendar',
      descriptionKey: 'step.callCalendar', whyKey: 'why.callCalendar',
      activeNodes: ['calendar'],
      nodeNotes: { weather: 'note.weatherResult', agent: 'note.rainLikely', calendar: 'note.calendarCall' },
      packets: [{ id: 'a4', connectorId: 'agent-calendar', direction: 'forward', labelKey: 'packet.call' }],
    },
    {
      id: 'observeCalendar',
      descriptionKey: 'step.observeCalendar', whyKey: 'why.observeCalendar',
      activeNodes: ['agent'],
      nodeNotes: { weather: 'note.weatherResult', calendar: 'note.calendarResult', agent: 'note.goalMet' },
      packets: [{ id: 'a5', connectorId: 'agent-calendar', direction: 'reverse', tone: 'response', labelKey: 'packet.result' }],
    },
    {
      id: 'answer',
      descriptionKey: 'step.answer', whyKey: 'why.answer',
      activeNodes: ['user'],
      nodeStates: { agent: 'degraded' },
      nodeNotes: { weather: 'note.weatherResult', calendar: 'note.calendarResult', agent: 'note.calls', user: 'note.answer' },
      packets: [{ id: 'a6', connectorId: 'user-agent', direction: 'reverse', tone: 'response', labelKey: 'packet.answer' }],
    },
  ],
};
