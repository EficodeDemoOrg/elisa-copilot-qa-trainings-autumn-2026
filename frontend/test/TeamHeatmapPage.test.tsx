import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { CompetencyLevel } from '@tsm/shared';
import { api } from '../src/api/client.js';
import { TeamHeatmapPage } from '../src/routes/TeamHeatmapPage.js';

afterEach(() => vi.restoreAllMocks());

describe('TeamHeatmapPage', () => {
  it('demonstrates the stale marker after reaching a skill target', async () => {
    let level: CompetencyLevel = 2;
    vi.spyOn(api, 'listTeams').mockResolvedValue([{ id: 't1', name: 'Team' }]);
    vi.spyOn(api, 'getHeatmap').mockImplementation(async () => ({
      teamId: 't1',
      engineers: [{ id: 'e1', name: 'Alex', role: 'Engineer', teamId: 't1' }],
      skills: [{ id: 's1', name: 'TypeScript', category: 'Languages', targetLevel: 3 }],
      cells: [{ engineerId: 'e1', skillId: 's1', level, belowTarget: level < 3 }],
    }));
    const setAssessment = vi.spyOn(api, 'setAssessment').mockImplementation(async (engineerId, skillId, nextLevel) => {
      level = nextLevel;
      return { engineerId, skillId, level, updatedAt: '2026-01-01T00:00:00Z' };
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const user = userEvent.setup();
    const page = () => (
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/teams/t1/heatmap']}>
          <Routes><Route path="/teams/:teamId/heatmap" element={<TeamHeatmapPage />} /></Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
    const { unmount } = render(page());
    const cell = await screen.findByTestId('cell-e1-s1');
    expect(cell).toHaveTextContent('2');
    expect(cell).toHaveClass('gap');

    await user.click(cell);
    await waitFor(() => expect(cell).toHaveTextContent('3'));
    expect(setAssessment).toHaveBeenCalledWith('e1', 's1', 3);
    expect(cell).toHaveClass('gap');

    unmount();
    render(page());
    await waitFor(() => expect(screen.getByTestId('cell-e1-s1')).toHaveTextContent('3'));
    expect(screen.getByTestId('cell-e1-s1')).not.toHaveClass('gap');
  });
});
