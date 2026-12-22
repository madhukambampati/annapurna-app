import { bars, choice, model, pct, stage, tone } from './shared'

export const local = model({
  id: 'local-processing', sim: 39, title: 'Follow a project through the browser', level: 'Beginner', minutes: 15,
  concepts: ['Browser-local processing', 'Data privacy', 'Trust signals', 'Privacy-first product development', 'Security scanning limitations', 'Performance optimization', 'Scan coverage', 'Responsible reporting'],
  definition: 'Browser-local processing means the page works on information on your device. Whether it also sends or keeps a copy depends on the rest of the design.',
  purpose: 'Trace an imaginary project from selection through analysis to a report. Decide whether “Your file stays here” and “All clear” are supported by evidence.',
  analogy: 'Reading a document at your desk is private only if nobody also sends a photograph of it or leaves a copy in the tray.',
  mechanics: [
    'A file picker gives the page access to a chosen file. The selection alone need not upload it. Explain which bytes are read, where they go, how long they stay and what someone can delete. Offer a sample before asking for a real file.',
    'Treat every file as untrusted. Check format, count, total expanded size and entry names. Read allowed text as data and never run project code. Stop safely on unexpected content. Real archive handling also needs nesting, time and expansion limits.',
    'A web worker can process chunks away from the page’s main thread. It can still use networking. Bound each chunk, provide cancellation and test on small devices. The input buffer is just one part of a real application’s memory use.',
    'Inspect all network paths, including error reports, for private contents or file names. Keep drafts in memory by default. Persistent local storage may outlive a tab, so explain retention and support deletion. A site host can still receive ordinary page requests.',
    'Report the checks performed, excluded material and next validation step. A clean result on a subset can never certify an entire release.'
  ],
  example: 'A fictional 8 MiB project contains four equal entries. Two source files and a configuration file can be read. One compiled binary needs a different tool. No files are opened or uploaded here.',
  mistake: 'A green score of 100% for two files can hide an unexamined configuration file. Always include a denominator and an explicit exclusion.',
  tradeoff: 'Keeping work in memory reduces persistence and loses unfinished results when the tab closes. Smaller buffers mean more reads. This model ignores decoding costs and fixed overhead.',
  task: 'Compare a local worker with and without diagnostics. If both scan the same files, which claim about privacy changes? Switch to a 24 MiB project and predict how many files are safely rejected.',
  repair: 'Use memory only and a chunked worker. Inspect supported text and disclose exclusions. For the oversized input, a clear rejection before reading is the correct result.',
  controls: [
    choice('size', 'Fictional expanded size', '8 MiB · within limit', '24 MiB · exceeds 16 MiB limit'),
    choice('worker', 'Read strategy', 'All accepted text at once', 'Worker in 1 MiB chunks'),
    choice('data', 'What happens to the selected content?', 'Send to a service', 'Local with file-name diagnostics', 'Local with cached copy', 'Local memory only'),
    choice('report', 'Coverage and label', 'Source only · “All clear”', 'All supported text · disclose exclusions')
  ],
  initial: { size: 0, worker: 1, data: 1, report: 1 },
  broken: { size: 0, worker: 0, data: 0, report: 0 },
  fixed: { size: 0, worker: 1, data: 3, report: 1 },
  run(v) {
    const size = v.size ? 24 : 8
    const accepted = size <= 16
    const files = accepted ? (v.report ? 3 : 2) : 0
    const read = files * size / 4
    const buffer = v.worker ? Math.min(1, read) : read
    const sent = v.data === 0 ? read : 0
    const names = v.data === 1 ? files : 0
    const stored = v.data === 2 ? read : 0
    const privateRun = !(sent || names || stored)
    const scoped = !!v.report
    const ok = privateRun && buffer <= 2 && (scoped || !accepted)
    const result = !accepted ? 'Rejected before reading. Choose an expanded project up to 16 MiB or use the sample.'
      : !privateRun ? 'The design sends or keeps details contrary to the memory-only promise. Remove the extra copy.'
      : buffer > 2 ? 'The input buffer exceeds this phone’s 2 MiB budget. Read in chunks.'
      : !scoped ? 'Two sources passed, but the configuration was skipped. Replace the blanket claim.'
      : 'Three text files examined locally. One configuration review needed. The binary remains unchecked.'
    const metrics = { 'Examined': `${files}/4`, 'Simulated transfer': `${sent} MiB`, 'Names sent separately': names, 'Saved locally': `${stored} MiB` }
    return {
      ok, result, metrics,
      frames: [
        stage('Selection', 'Check declared expanded size and entry count.', 'A mebibyte (MiB) is a unit of data size. Enforce the limit before reading and again as data expands.', { 'Entries': 4, 'Expanded': `${size} MiB`, 'Limit': '16 MiB' }, { tone: accepted ? 'ok' : 'warn' }),
        stage('Input buffer', !accepted ? 'Reject all four entries.' : v.worker ? 'Read one bounded chunk at a time.' : 'Read all selected text in one batch.', 'The buffer is a temporary working area. In this model it can hold 2 MiB without exceeding the budget.', { 'Peak input': `${buffer} MiB`, 'Reads': v.worker ? read : Number(accepted), 'Examined': files }, { tone: tone(buffer <= 2), bars: bars(8, { 'Buffer MiB': buffer, 'Budget MiB': 2 }) }),
        stage('Data boundary', !accepted ? 'No file data available.' : sent ? 'A copy would leave the device.' : names ? 'File names would leak through diagnostics.' : stored ? 'A cache would outlive the tab.' : 'Drop working references after the report.', 'This trace simulates all transfers. In a real review inspect request bodies, error paths and browser storage. Dropping references does not guarantee immediate memory erasure.', { 'Read': `${read} MiB`, 'Would send': `${sent} MiB`, 'Names': names, 'Cached': `${stored} MiB` }, { tone: tone(privateRun) }),
        stage('Report', !accepted ? 'Too large. Try a smaller file or open the sample.' : scoped ? 'Three of four checked. Review the public storage setting.' : '“All clear” hides two unexamined entries.', 'A limited scan must identify what it cannot determine. A rejection earns no scan score.', { 'Coverage': pct(files, 4), 'Checks passed': pct(accepted ? 2 : 0, files), 'Unchecked': 4 - files }, { tone: tone(!accepted || scoped) }),
        stage('Promise audit', result, 'The target is honest communication, bounded processing and no private data leaving or persisting. Even a successful design can find a defect in the project.', metrics, { tone: tone(ok) })
      ],
      table: { headers: ['Entry', 'Type', 'Result'], rows: ['Reader', 'Report', 'Settings', 'Library'].map((name, i) => [name, ['Text', 'Text', 'Config', 'Binary'][i]!, !accepted ? 'Rejected' : i >= files ? 'Unchecked' : i === 2 ? 'Review public storage' : 'Passed']) }
    }
  },
  questions: [
    { prompt: 'A worker reads the project locally. An error logger sends the file name. What can you claim?', options: ['No file details leave', 'No content or metadata exists', 'Local analysis with a metadata leak'], answer: 2, feedback: ['A name is a file detail.', 'A filename is metadata and can identify a client.', 'Inspect diagnostics separately from the analysis path.'] },
    { prompt: 'Two source checks passed. A configuration file and a binary were skipped. What should the report say?', options: ['Two passed, two unexamined', '100% launch ready', 'Two confirmed defects'], answer: 0, feedback: ['This preserves both the evidence and the gap.', 'The excluded items could change the launch decision.', 'An untested file is an unknown.'] }
  ],
  interview: { prompt: 'How would you test the promise that private project details remain on the device?', answer: 'Use a fictional file with distinct markers in the name and contents. Inspect requests and storage during success, errors, cancellation, reload and deletion. Check third-party code and server logging policy separately. Report the build and flows exercised.', followUp: 'How should an unexamined binary change the wording of a report?' },
  sources: [
    ['MDN · Using files from web applications', 'https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications'],
    ['MDN · Using web workers', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers'],
    ['OWASP · File upload controls', 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html']
  ]
})
