import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../i18n/I18nProvider';
import { emptyProgress } from '../../platform/progress/model';
import { progressStore } from '../../platform/progress/store';
import MyLearningPage from './MyLearningPage';

// A direct dashboard visit must not pull in the full lab instructions,
// incident evidence or all the interview, project and comparison content.
vi.mock('../../data/catalog', () => { throw Error('Unexpected full catalogue import'); });
vi.mock('../../data/labs', () => { throw Error('Unexpected full lab import'); });
vi.mock('../../data/scenarios', () => { throw Error('Unexpected full incident import'); });

afterEach(() => { progressStore.clearAll(); });

it('resolves saved activities from the lightweight indexes', () => {
  progressStore.replace({
    ...emptyProgress(),
    bookmarks: ['scenario:dns-nxdomain', 'project:checkout-api-contract'],
    scenarios: { 'dns-nxdomain': { solvedAt: '2025-12-02T12:00:00.000Z', hintsUsed: 0, wrongAttempts: 0 } },
    labs: { docker: { tasks: [], practice: ['guided'] } },
  });
  render(<MemoryRouter><I18nProvider lang="en"><MyLearningPage /></I18nProvider></MemoryRouter>);
  expect(screen.getByTestId('stat-scenarios')).toHaveTextContent('1');
  expect(screen.getByRole('link', { name: 'Try the challenge' })).toHaveAttribute('href', '/labs/docker#challenge');
  expect(screen.getByTestId('bookmarks').querySelector('a[href="/troubleshooting/dns-nxdomain"]')).not.toBeNull();
  expect(screen.getByTestId('bookmarks').querySelector('a[href="/projects/checkout-api-contract"]')).not.toBeNull();
});
