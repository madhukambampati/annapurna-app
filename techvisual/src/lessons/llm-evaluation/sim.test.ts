import { describe, expect, it } from 'vitest';
import { compare, judge } from './sim';

describe('comparing versions', () => {
  it('six points better on 50 cases is inside the noise', () => {
    expect(compare(50, 'better').verdict).toBe('inconclusive');
  });
  it('six points better on 1000 cases is a real improvement', () => {
    expect(compare(1000, 'better').verdict).toBe('better');
  });
  it('a real regression shows up with enough cases', () => {
    expect(compare(1000, 'worse').verdict).toBe('worse');
  });
  it('no change is never significant', () => {
    expect(compare(1000, 'same').verdict).toBe('inconclusive');
  });
});

describe('LLM judge', () => {
  it('a calibrated judge with a rubric and swapped order is trusted', () => {
    expect(judge({ sameModel: false, noSwap: false, noRubric: false, calibrated: true }).key).toBe('trusted');
  });
  it('several biases make it untrustworthy', () => {
    expect(judge({ sameModel: true, noSwap: true, noRubric: true, calibrated: true }).agreement).toBe(55);
  });
  it('without human labels the agreement is unknown', () => {
    expect(judge({ sameModel: false, noSwap: false, noRubric: false, calibrated: false }).key).toBe('unmeasured');
  });
});
