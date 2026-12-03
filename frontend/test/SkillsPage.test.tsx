import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { api } from '../src/api/client.js';
import { SkillsPage } from '../src/routes/SkillsPage.js';

describe('SkillsPage', () => {
  it('demonstrates the stale count after clearing a skill filter', async () => {
    vi.spyOn(api, 'listSkills').mockResolvedValue([
      { id: 's1', name: 'TypeScript', category: 'Languages', targetLevel: 3 },
      { id: 's2', name: 'Docker', category: 'Tools', targetLevel: 3 },
    ]);
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const user = userEvent.setup();
    render(<QueryClientProvider client={qc}><SkillsPage /></QueryClientProvider>);

    const table = await screen.findByRole('table');
    expect(await within(table).findByText('Docker')).toBeInTheDocument();
    expect(screen.getByText('2 of 2')).toBeInTheDocument();

    const filter = screen.getByPlaceholderText('Filter by name or category…');
    await user.type(filter, 'TypeScript');
    expect(within(table).queryByText('Docker')).not.toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();

    await user.clear(filter);
    expect(within(table).getByText('Docker')).toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
