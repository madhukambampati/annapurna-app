import type { PanelModel } from '../../lesson-kit/model';

/** A local release review of two defensive checks. No request or learner code is executed. */
export const reviewModel: PanelModel = {
  testId: 'release-review',
  controls: [
    { kind: 'toggle', id: 'binding', labelKey: 'review.binding', initial: true },
    { kind: 'toggle', id: 'encoding', labelKey: 'review.encoding', initial: true },
  ],
  evaluate(inputs) {
    const passed = Number(inputs.binding) + Number(inputs.encoding);
    return {
      status: passed === 2 ? 'ok' : 'busy',
      statusKey: passed === 2 ? 'review.approved' : 'review.hold',
      metrics: [{ labelKey: 'review.evidence', value: passed + ' / 2' }],
      table: { headKeys: ['review.check', 'review.result'], rows: [
        { cells: ['@review.query', inputs.binding ? '@review.present' : '@review.missing'] },
        { cells: ['@review.comment', inputs.encoding ? '@review.present' : '@review.missing'] },
      ] },
    };
  },
};
