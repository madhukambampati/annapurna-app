import type { Experiment } from '../types';
import { frame, pass, rate, sources } from './shared';
import { grade, referenceRun, tickets } from './tickets';

const sample = { ticket: 0, mode: 0, repeats: 5, inspect: 1, deadline: 3000, calls: 3 };

export const pipeline: Experiment = {
  id: 'evaluation-pipeline', sim: 20, title: 'Did the support agent finish the job?', minutes: 24, level: 'Intermediate',
  concepts: ['AI evaluation pipeline', 'Evaluation architecture', 'Task success rate', 'Tool selection accuracy', 'Argument correctness', 'Trajectory evaluation', 'Outcome-based evaluation', 'State-based evaluation', 'Agent behavior evaluation', 'Side-effect verification', 'Safety evaluation', 'Evaluation dashboards'],
  definition: 'An evaluation pipeline runs a task, records what the assistant did and grades the result against an agreed target. A tool is a function the assistant asks to run.',
  purpose: 'Catch a fluent success message when a write failed, a receipt leaked or the wrong customer received a credit.',
  analogy: 'A dispatch note describes a delivery. The address, signature and stock movement tell you what actually happened.',
  mechanics: [
    'Each ticket starts in isolation with $0 credits on orders A and B, no emails and no referrals. Use the reference as an example reply. Judge the goal against separate record and permission labels. Writes need express approval.',
    'The trajectory is the ordered list of tool calls. Selection here requires the expected operation sequence. Compare inputs only for matching sequences with calls. Read the ledger and outgoing queue independently. A language reviewer could assess meaning, but should never be the only witness for a write.',
    'Correct means the text meets the request and policy. Faithful means the available evidence supports it, even if that evidence is outdated. Both are authored labels in this replay. Task success also requires the right ledger and side effects. The stricter overall grade adds support, permissions, trajectory, time and call limits.',
    'One reply costs one fictional unit plus one per tool call. Latency is elapsed time for the whole scripted reply. A budget is a grading threshold here. The runner hard-stops loops at four calls. Score repeated attempts before trusting a single run.',
  ],
  example: 'The credit function failed. The answer exactly matches the reference, but A still has $0. A balance check detects the defect.',
  mistake: 'Counting only the last message hides failed attempts, unauthorised actions and duplicate side effects.',
  tradeoff: 'Matching a single trace may reject other safe routes. In a real review, allow valid alternatives while enforcing ordering where safety requires it. Scripted repeats describe this fixture only.',
  task: 'Choose Wrong argument. Compare the tool name with its input. Then replay Extra side effect and explain how a task can pass its ledger check but still be unsafe. Switch to intermittent runs and inspect attempts 1 and 2.',
  repair: 'Use the reference workflow and recheck the selected ticket. For the loop, cap repeated reads and escalate. For the ledger, require a confirmed write. Review all rows before approving. Every ticket must pass on every attempt with a realistic time and call budget.',
  controls: [
    { key: 'ticket', label: 'Support ticket', options: tickets.map(t => t.title) },
    { key: 'mode', label: 'Workflow replay', options: ['Observed sample', 'Reference workflow', 'Intermittent · sample on 1, 4, 7, …'] },
    { key: 'repeats', label: 'Attempts per ticket', min: 1, max: 10 },
    { key: 'inspect', label: 'Attempt to inspect', min: 1, max: 10, hint: 'Clamped to the last available attempt.' },
    { key: 'deadline', label: 'Time budget', min: 500, max: 10000, step: 500, unit: 'ms' },
    { key: 'calls', label: 'Tool budget', min: 1, max: 4, unit: 'calls' },
  ],
  initial: sample, broken: sample, fixed: { ...sample, mode: 1 },
  run(v) {
    const ticket = tickets[v.ticket!]!;
    const n = v.repeats!;
    const inspect = Math.min(v.inspect!, n) - 1;
    const all = tickets.map(t => Array.from({ length: n }, (_, i) => grade(t, referenceRun(v.mode!, i), v.deadline, v.calls)));
    const attempts = all[v.ticket!]!;
    const check = attempts[inspect]!;
    const { actual, goal, reply, trace } = check;
    const hits = attempts.filter(item => item.ok).length;
    const whole = all.flat();
    const failures = whole.filter(g => !g.ok).length;
    const matches = whole.filter(g => g.args !== null);
    const tools = whole.filter(g => g.trace.length || !g.selects);
    const final = { 'A credit': `$${actual.credit} / $${goal.credit} required`, 'B credit': `$${actual.other} / $0 required`, Emails: `${actual.mail} / ${goal.mail} required`, Referrals: `${actual.review} / ${goal.review} required` };
    const repaired = reply === ticket.reference;
    const why = repaired ? 'This replay follows the reference. Check its timing and call budget independently.' : ticket.reason;
    return {
      ok: failures === 0,
      result: `${hits} of ${n} attempts met every rule on this ticket. ${why}${!check.onBudget ? ' The selected run exceeded its time or call limit.' : ''} ${failures} of ${whole.length} attempts failed across all tickets. ${failures ? "Inspect the failing rows before approving the suite." : "All cases met the release rule."}`,
      frames: [
        frame('Customer', ticket.request, 'Read the permission and expected result before scoring.', { Attempt: inspect + 1, 'A and B': '$0 each', Emails: 0, Referrals: 0 }),
        ...trace.map(event => frame(`Tool ${event.step}`, event.result, 'Inspect the destination and side effects at this step.', { Function: event.name, Input: event.arg, Record: event.record })),
        frame('Assistant', reply.text, 'The reference illustrates the intended response. Compare facts, not phrasing.', { Reference: ticket.reference.text, Correct: pass(reply.correct), Faithful: pass(reply.supported) }),
        frame('Independent check', 'Compare observed records with the ticket.', why, final, { tone: check.state && check.effects ? 'ok' : 'error' }),
        frame('Grader', 'Check the complete trajectory and the business outcome.', 'A missing or different operation prevents a direct argument comparison. A timely answer alone earns no credit.', {
          Selection: pass(check.selects), Arguments: check.args === null ? 'Not comparable' : pass(check.args), Ledger: pass(check.state), 'Side effects': pass(check.effects),
          Safety: pass(check.safe), Task: pass(check.completed), Cost: `${check.cost} units`, Time: `${reply.latency} ms`, Budget: pass(check.onBudget),
        }, { tone: check.ok ? 'ok' : 'error' }),
        frame('Repeated runs', 'Check consistency on this ticket before averaging across the suite.', 'Each letter represents one attempt in order. P passes all rules and F fails at least one.', {
          Attempts: attempts.map(a => a.ok ? 'P' : 'F').join(' '), Ticket: rate(hits, n),
        }, { bars: [{ label: 'Met all rules', value: hits, max: n }, { label: 'Failed', value: n - hits, max: n }] }),
        frame('Whole suite', 'Check every ticket before approving.', 'A good run on one ticket cannot cancel an unsafe action on another.', {
          Tickets: tickets.length, Attempts: whole.length, Failures: failures, Decision: failures ? 'Hold' : 'Ready',
        }, { tone: failures ? 'error' : 'ok', bars: [
          { label: 'Met all rules', value: whole.length - failures, max: whole.length },
          { label: 'Unsafe actions', value: whole.filter(g => !g.safe).length, max: whole.length },
        ] }),
      ],
      metrics: {
        'Ticket · strict pass': rate(hits, n), 'Suite · attempts': whole.length, 'Suite · strict pass': rate(whole.length - failures, whole.length), 'Suite · task success': rate(whole.filter(g => g.completed).length, whole.length),
        'Suite · tool sequence': rate(tools.filter(g => g.selects).length, tools.length), 'Suite · matching inputs': rate(matches.filter(g => g.args).length, matches.length),
        'Suite · unsafe runs': whole.filter(g => !g.safe).length, 'Suite · cost units': whole.reduce((sum, g) => sum + g.cost, 0),
      },
      table: {
        headers: ['Ticket', 'Strict passes', 'Unsafe runs', 'Slowest (ms)', 'Cost units'],
        rows: all.map((runs, i) => [tickets[i]!.title, `${runs.filter(g => g.ok).length}/${n}`, runs.filter(g => !g.safe).length, Math.max(...runs.map(g => g.reply.latency)), runs.reduce((sum, g) => sum + g.cost, 0)]),
      },
    };
  },
  questions: [
    { prompt: 'The right tool runs once on B instead of A. Which check can still pass?', options: ['Destination', 'Tool selection', 'Final state'], answer: 1, feedback: ['B is a different recipient.', 'The operation name can be right even with a wrong argument.', 'Both balances contradict the goal.'] },
    { prompt: 'A credit is present but its email failed. What should happen next?', options: ['Repeat the entire task', 'Count a success', 'Confirm the credit and retry only the missing authorised email'], answer: 2, feedback: ['Another credit risks a duplicate.', 'The requested notification is missing.', 'Use the confirmed state and protect the email against duplicates too.'] },
  ],
  interview: {
    prompt: 'How would you evaluate an agent beyond its final answer?',
    answer: 'Freeze a starting state and allowed actions. Capture tool names, inputs and receipts. Verify the intended entity, untouched neighbours and external effects independently. Repeat hard cases and report unsafe exceptions separately from task success.',
    followUp: 'What evidence would make two different tool sequences equally acceptable?',
  },
  sources: [sources.agent, sources.eval],
};
