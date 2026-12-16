import { answer, createRagState, indexedChunks, LEAVE_QUESTION, rank, reindex, updatePolicy } from '../../../lessons/rag/sim';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
  heading: 'Find a source before answering',
  layout: 'document',
  see: 'A colleague asks how much leave they get. A handbook can answer it. Searching for the right passage before answering makes the response easier to check.',
  predict: check('The handbook changes but the search copy still holds the old paragraph. Which number might the answer use?', ['The old number', 'Always the new number', 'A number from a calendar'], 0, 'The assistant sees the passage the search copy returned. If that copy is out of date, it may quote the old policy.', ["", "Which copy does retrieval actually read?", "The answer is grounded in a handbook passage. Inspect its version."]),
  interact: 'Open the handbook, find the relevant paragraph, and send it to the simulated assistant.',
  understand: 'Retrieval means finding useful text. The found passage gives the answering system evidence. In this exercise the answer is simulated from a small sample, with no model call.',
  practise: 'Switch from leave to travel. Run the retrieval again and look for a different supporting passage.',
  break: 'Update the handbook without updating the search copy. Compare the two leave figures.',
  fix: 'Refresh the search copy and ask about leave again. Check that the answer cites the updated 24-day policy.',
  validate: check('How do you check the result after re-indexing?', ['Confirm only that words appeared', 'Compare the cited paragraph and the new answer with the latest handbook', 'Turn off search and ask twice'], 1, 'Matching the latest source and answering from it confirms both retrieval and the response.', ["An answer can contain words from an obsolete paragraph. Inspect the citation.", "", "Repeating a question without retrieval does not check the new index."]),
  terms: [['Chunk', 'One passage from a document.'], ['Index', 'The searchable copy of the passages.'], ['Citation', 'A pointer to the source used for an answer.']],
  choices: ['Ask about leave', 'Ask about travel'], run: 'Open the next part', faultLabel: 'Change the handbook to 24 days', fixLabel: 'Refresh the search copy', positions: 4,
  frame: ({ input, position, fault, fixed }) => {
    let state = createRagState(true, true);
    if (fault || fixed) state = updatePolicy(state);
    if (fixed) state = reindex(state);
    const query = input ? 'How do I book travel for a work trip?' : LEAVE_QUESTION.text;
    const hits = rank(query, indexedChunks(state)).slice(0, 2);
    const reply = answer(state);
    const leading = hits[0]?.chunk;
    const replyText = input ? leading?.text ?? 'No supporting passage' : `${reply.days ?? 'No supported number'}${reply.days ? ' days' : ''}`;
    const citation = input ? leading?.source : reply.source;
    return {
      parts: [
        part('book', 'file', 'Original handbook', `Leave: ${state.docVersion === 1 ? 18 : 24} days`, undefined, position >= 1 ? ['Leave paragraph', 'Laptop paragraph', 'Travel paragraph'] : []),
        part('retrieval', 'file', 'Search results', position >= 2 ? 'Most relevant passages' : 'Waiting for the question', fault ? 'warning' : undefined, position >= 2 ? hits.map((hit) => hit.chunk.text) : []),
        part('answer', 'file', 'Simulated answer', position >= 3 ? replyText : 'Waiting for evidence', position >= 3 ? fault ? 'bad' : 'good' : undefined, position >= 3 && citation ? [`Source: ${citation}`] : []),
      ],
      recovered: position === 3 && input === 0 && reply.outcome === 'correct' && reply.days === 24 && reply.source === leading?.source,
      caption: input ? 'The travel passage explains how to book a trip. It cannot confirm a change to the leave policy.' : fault ? 'Search still finds the old 18-day policy even though the handbook says 24.' : fixed ? 'Search now returns the updated passage. The answer cites the new policy.' : 'The selected passage supplies the number and source.',
      result: position >= 3 ? input ? 'Answer drawn from the selected travel passage' : `${reply.days ?? 'No'} days${fault ? ' · stale evidence' : ' · with source'}` : 'Building the answer',
    };
  },
};

export default guide;
