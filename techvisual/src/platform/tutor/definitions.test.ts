import { describe, expect, it } from 'vitest';
import questions from '../../data/lessonQuestions.json';
import { definitionSource } from './definitions';

describe('definition questions in Learning Help', () => {
  it('points every lesson question back to its own definition', () => {
    for (const [id, question] of Object.entries(questions)) {
      expect(definitionSource(question.toUpperCase().replace('?', ''))).toBe('lesson:' + id);
    }
  });

  it('recognises simple phrasing without overriding more specific questions', () => {
    expect(definitionSource('What are variables?')).toBe('lesson:variables-types-memory');
    expect(definitionSource('what is a loop')).toBe('lesson:control-flow-functions');
    expect(definitionSource('What does a test case mean?')).toBe('lesson:test-design-techniques');
    expect(definitionSource('What is a database?')).toBe('topic:databases');
    expect(definitionSource('what is a variable in Terraform?')).toBeUndefined();
    expect(definitionSource('what is a loop in an agent?')).toBeUndefined();
  });
});
