import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { getUpstream } from '../../data-services/pcex-backend.js';
import App from './App.jsx';

const firstOutlet = 'POINT (-124 51)';
const secondOutlet = 'POINT (-123 50)';

vi.mock('../../data-services/pcex-backend.js', () => ({ getUpstream: vi.fn() }));
vi.mock('../../data-services/scip-backend.js', () => ({
    getBasins: async () => [],
    getConservationUnits: async () => [],
    getTaxons: async () => [],
    getWatersheds: async () => [],
}));
vi.mock('../../data-services/public.js', () => ({
    getHelpTexts: async () => ({}),
    getIndicatorMapOptions: async () => ({}),
    getWhitelist: async () => [],
}));

vi.mock('../DataDisplay/DataDisplay.jsx', () => ({
    default: ({ region }) => <output aria-label="Selected region">{region?.name ?? 'No region'}</output>,
}));
vi.mock('../MapDisplay/MapDisplay.jsx', () => ({
    default: ({ onSelectOutlet }) => (
        <>
            <button onClick={() => onSelectOutlet(firstOutlet)}>Place first outlet</button>
            <button onClick={() => onSelectOutlet(secondOutlet)}>Place second outlet</button>
            <button onClick={() => onSelectOutlet(null)}>Remove outlet</button>
        </>
    ),
}));

afterEach(() => {
    cleanup();
    vi.mocked(getUpstream).mockReset();
});

function deferUpstream(coordinates) {
    let resolve;
    vi.mocked(getUpstream).mockReturnValueOnce(new Promise(resolveResponse => {
        resolve = resolveResponse;
    }));
    return () => act(async () => {
        resolve({
            boundary: {
                geometry: { type: 'Polygon', coordinates: [] },
                properties: { mouth: { geometry: { type: 'Point', coordinates } } },
            },
        });
    });
}

test('a late watershed response cannot restore a removed outlet', async () => {
    const finishFirst = deferUpstream([-124, 51]);
    await act(async () => { render(<App />); });

    fireEvent.click(screen.getByRole('button', { name: 'Place first outlet' }));
    expect(getUpstream).toHaveBeenCalledWith(firstOutlet);
    fireEvent.click(screen.getByRole('button', { name: 'Remove outlet' }));
    await finishFirst();

    expect(screen.getByLabelText('Selected region')).toHaveTextContent('No region');
});

test('only the current outlet can apply its upstream region', async () => {
    const finishFirst = deferUpstream([-124, 51]);
    const finishSecond = deferUpstream([-123, 50]);
    await act(async () => { render(<App />); });

    fireEvent.click(screen.getByRole('button', { name: 'Place first outlet' }));
    fireEvent.click(screen.getByRole('button', { name: 'Place second outlet' }));
    expect(getUpstream).toHaveBeenLastCalledWith(secondOutlet);
    await finishSecond();
    await finishFirst();

    const region = screen.getByLabelText('Selected region');
    expect(region).toHaveTextContent('Upstream of 50 -123');

    fireEvent.click(screen.getByRole('button', { name: 'Remove outlet' }));
    expect(region).toHaveTextContent('No region');
});
