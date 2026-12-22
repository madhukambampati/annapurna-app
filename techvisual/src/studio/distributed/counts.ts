import type { Experiment, Run, Values } from '../types'
import { bar, read, trace } from './shared'

const formulas = ['COUNT(*)', 'COUNT(code)', 'COUNT(DISTINCT code)', "COUNT(DISTINCT NULLIF(code, ''))"]

function countCodes(v: Values): Run {
  const { frames, step } = trace()
  const scenario = read(v, 'data', 3)
  const values: (string | null)[] = [
    ['A', null, '', 'A', 'B'], ['A', 'B', 'C'], [null, null, null], [],
  ][scenario]!
  const selected = read(v, 'formula', 3)
  const targetIndex = read(v, 'goal', 3)
  const rows: (string | number)[][] = []
  let seen = 0, known = 0
  const distinct = new Set<string>()
  const totals = () => [seen, known, distinct.size, distinct.size - Number(distinct.has(''))]
  const metrics = () => ({ Rows: seen, 'Non-NULL': known, Distinct: distinct.size, 'Distinct nonempty': totals()[3]! })
  const code = 'SELECT ' + formulas[selected] + ' FROM tickets'
  step('SQL reader', 'Choose what one count means', 'A row represents one ticket. Several tickets may share a code. A blank code is recorded text of length zero. NULL means the value is missing.', {
    state: { 'Source rows': values.length, 'Count so far': 0 }, code,
  })
  values.forEach((value, index) => {
    seen++
    const label = value === null ? 'NULL' : "'" + value + "'"
    const repeat = value !== null && distinct.has(value)
    if (value !== null) {
      known++
      distinct.add(value)
    }
    const why = value === null ? 'Only the row count increases. Every count of the column skips the missing value.'
      : repeat ? 'Another ticket has this code. Non-NULL increases, while the set of distinct codes stays the same.'
        : value === '' ? "The empty string counts as a distinct value. NULLIF changes it to NULL for the final count."
          : 'A new nonempty code contributes to all four totals.'
    rows.push([seen, label, ...totals()])
    step('Row ' + (index + 1), 'Read ' + label, why, {
      code, state: { 'Distinct set': [...distinct].map(item => "'" + item + "'").join(', ') || 'Empty', 'Selected count': totals()[selected]! },
      metrics: metrics(), bars: totals().map((n, i) => bar(['Rows', 'Non-NULL', 'Distinct', 'Distinct nonempty'][i]!, n, values.length)),
    })
  })
  const expected = totals()[targetIndex]!, value = totals()[selected]!
  // Test against the general business rule, not a coincidental match in one dataset.
  const ok = selected === targetIndex
  const result = ok ? 'Correct rule. This query returns ' + value + ' for these tickets.'
    : expected === value ? 'The numbers happen to match. Try the mixed sample to check whether the rule still holds.'
      : 'The query returned ' + value + ' but the question requires ' + expected + '. Compare the first row where the running counts diverge.'
  step('Report review', 'Compare the query with the question', result, {
    code, state: { Returned: value, Expected: expected, 'Rule matches': ok ? 'Yes' : 'No' }, metrics: metrics(), tone: ok ? 'ok' : 'error',
  })
  return {
    frames, ok, result, metrics: metrics(),
    table: { headers: ['Row', 'Code', 'All', 'Known', 'Distinct', 'Distinct nonempty'], rows: rows.length ? rows : [['No rows', '—', 0, 0, 0, 0]] },
  }
}

export const counts: Experiment = {
  id: 'sql-counts', sim: 0, title: 'What does SQL count when data is missing?', minutes: 13, level: 'Beginner',
  concepts: ['SQL NULL vs empty strings', 'COUNT(*) vs COUNT(column)', 'COUNT(DISTINCT column)', 'Data quality', 'NULLIF'],
  definition: 'SQL is a language for asking questions about tables. Each row describes an item. A column holds one kind of detail. COUNT returns the number of items that fit a counting rule.',
  purpose: 'Choose the correct total for a report when some details are missing, blank or repeated.',
  analogy: 'A visitor book may contain five signed entries, two with the same team and one with no team field. Counting entries answers a different question from counting teams.',
  example: "Five support tickets have codes 'A', NULL, '', 'A' and 'B'. That gives five tickets, four recorded codes, three distinct recorded values and two distinct nonempty codes.",
  mechanics: [
    "NULL marks missing information. In PostgreSQL, '' is a present string with zero characters. Use IS NULL to find missing values. Use code = '' to match empty strings. Comparing a value with = NULL returns unknown.",
    'SELECT asks for a result and FROM names the table. COUNT(*) counts every row. COUNT(code) counts rows whose code is present, including repeated and empty strings. COUNT(DISTINCT code) counts each different present value once.',
    "NULLIF(code, '') treats an empty string as missing for this query. Combine it with DISTINCT to count different nonempty codes. The stored values remain unchanged.",
    'A single aggregate query without grouping returns a count of zero even on an empty table. Running totals here illustrate the meaning. A database can compute them in a different order.',
  ],
  mistake: 'An all-unique sample can make several queries return the same number. Validate the rule with a duplicate, a missing value and an empty string.',
  tradeoff: 'These examples follow PostgreSQL text semantics. Some systems handle empty text differently. A string containing a space still has a character. Define the cleaning policy before changing it.',
  task: 'Step through the mixed sample. Predict which totals change on the empty string and on the second A. Then switch to no rows.',
  repair: "For distinct nonempty codes use COUNT(DISTINCT NULLIF(code, '')). Expect two for the mixed sample, three for the unique sample and zero for missing or absent rows.",
  controls: [
    { key: 'data', label: 'Ticket codes', options: ['Mixed · A, NULL, empty, A, B', 'Unique · A, B, C', 'Three NULL values', 'No rows'] },
    { key: 'goal', label: 'Count', options: ['All tickets', 'Rows with a recorded value', 'Distinct recorded values', 'Distinct nonempty codes'] },
    { key: 'formula', label: 'SQL expression', options: formulas },
  ],
  initial: { data: 0, goal: 0, formula: 0 }, broken: { data: 0, goal: 3, formula: 2 }, fixed: { data: 0, goal: 3, formula: 3 }, run: countCodes,
  questions: [
    { prompt: "For NULL, '', 'B', 'B', what do COUNT(*), COUNT(code) and COUNT(DISTINCT code) return?", options: ['4, 2, 1', '4, 3, 2', '4, 4, 3'], answer: 1, feedback: ['The empty string is a recorded value and distinct from B.', 'All four rows exist. Three values are present, and two are different.', 'NULL is skipped when counting the column.'] },
    { prompt: 'Which condition selects only missing codes in PostgreSQL?', options: ['code IS NULL', 'code = NULL', "code = ''"], answer: 0, feedback: ['IS NULL tests for a missing value.', 'The equality comparison yields unknown.', 'This finds recorded empty text.'] },
  ],
  interview: { prompt: 'Why can a report count more tickets than customer codes?', answer: 'Missing codes lower COUNT(code). Repeated codes reduce COUNT(DISTINCT code) further. I would first check what a row represents and whether blanks count as recorded codes.', followUp: 'What happens if a join duplicates every ticket twice?' },
  sources: [['PostgreSQL · Aggregate functions', 'https://www.postgresql.org/docs/current/functions-aggregate.html'], ['PostgreSQL · Aggregate expressions', 'https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES'], ['PostgreSQL · NULLIF', 'https://www.postgresql.org/docs/current/functions-conditional.html#FUNCTIONS-NULLIF']],
}
