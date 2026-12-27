import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CAREER_PATHS } from '../../data/careers';

const starters = [
  ['qa-engineer', 'Check whether a checkout charges the right amount', 'Compare the total you expect with what the cart shows. You can start without writing code.'],
  ['frontend', 'Make a page people can read on a phone', 'Write a heading and style a pickup notice in the HTML and CSS practice inside Step 1.'],
  ['backend', 'Build the service behind a website', 'Follow a request to a server and decide what information it should return.'],
  ['data-analyst', 'Find patterns in sales figures', 'Start with a business question and decide which rows you need to count.'],
  ['network-engineer', 'Find out why a website will not open', 'Trace a website name to its address and follow the connection.'],
  ['devops', 'Help a team release software safely', 'Start by finding files and reading messages on a Linux computer.'],
  ['security', 'Keep private records safe', 'Learn how a service checks who you are and which records you can open.'],
  ['ai-engineer', 'Build an assistant that answers questions', 'Start with simple Python instructions before working with a language model.'],
  ['business-analyst', 'Turn a customer request into a clear rule', 'Write down who needs a change and what would prove it works.'],
] as const;

export function PathPicker() {
  const [id, setId] = useState('');
  const starter = starters.find(([key]) => key === id);
  const path = CAREER_PATHS.find(p => p.id === id);
  return <details className="finder-start">
    <summary>Which path fits me?</summary>
    <label>What would you like to try first?
      <select value={id} onChange={event => setId(event.target.value)}>
        <option value="">Choose a task</option>
        {starters.map(([key, task]) => <option key={key} value={key}>{task}</option>)}
      </select>
    </label>
    <div aria-live="polite">
      {starter && path ? <p><strong>Try {path.title}.</strong> {starter[2]} <Link to={'/career-paths/' + path.id}>Open the {path.title} roadmap →</Link></p>
        : <p>Still exploring? <Link to="/programming/python?unit=first-greeting">Try one line of Python</Link>. You can switch paths at any time.</p>}
    </div>
  </details>;
}
