import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { TOPICS } from '../data/topics';
import { Card } from './ui';
import { CatalogueArt } from './CatalogueArt';

describe('catalogue illustrations', () => {
  it('uses distinct inline scenes for every published topic', () => {
    const { container } = render(<>{TOPICS.map(({ id }) => <CatalogueArt key={id} topic={id} />)}</>);
    const art = [...container.querySelectorAll('svg.catalogue-art')];
    expect(new Set(art.map(svg => svg.innerHTML)).size).toBe(TOPICS.length);
    expect(container.querySelector('img, image, use, a')).toBeNull();
  });

  it('illustrates the specific task and leaves the title as the single accessible link', () => {
    const { container } = render(
      <MemoryRouter>
        <ul>
          <Card title="AI" to="/learn/ai" art={<CatalogueArt topic="ai" />} />
          <Card title="Retrieval" to="/learn/ai/rag" art={<CatalogueArt topic="ai" item="rag" />} />
        </ul>
      </MemoryRouter>,
    );
    const [topic, lesson] = container.querySelectorAll('svg.catalogue-art');
    expect(lesson).toHaveAttribute('aria-hidden', 'true');
    expect(lesson?.innerHTML).not.toBe(topic?.innerHTML);
    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Retrieval' })).toHaveAttribute('href', '/learn/ai/rag');
  });
});
