import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { geoJSONtoWKT, MAXAREALENGTH } from '../helpers/GeographyHelpers.js';
import { getNcwmsPalettes } from './ncwms.js';
import { annualCycleDataRequest, longTermAverageDataRequest } from './pcex-backend.js';
import { getHelpTexts } from './public.js';
import { fetchAreaJSON } from './requests.js';
import { getSalmonPopulation, getTaxons, getWatersheds } from './scip-backend.js';

vi.mock('../config.js', () => ({
    default: {
        REACT_APP_SCIP_API_URL: 'https://example.test/scip-api',
        REACT_APP_PCEX_API_URL: 'https://example.test/pcex-api',
        REACT_APP_NCWMS_URL: 'https://example.test/ncwms?dataset=bc',
        PUBLIC_URL: '/scip/app',
    },
}));

const fetchMock = vi.fn();
const point = { type: 'Point', coordinates: [-123.25, 49.5] };

beforeEach(() => {
    fetchMock.mockReset().mockImplementation(async () => Response.json([]));
    vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

test('SCIP watershed queries encode WKT and omit absent filters', async () => {
    await expect(getWatersheds(point, 'Coho & others')).resolves.toEqual([]);

    const [url, options] = fetchMock.mock.lastCall;
    expect(options.method).toBe('GET');
    expect(new URL(url).pathname).toBe('/scip-api/region');
    expect(Object.fromEntries(new URL(url).searchParams)).toEqual({
        kind: 'watershed',
        overlap: 'POINT (-123.25 49.5)',
        common_name: 'Coho & others',
    });

    await getWatersheds();
    expect([...new URL(fetchMock.mock.lastCall[0]).searchParams]).toEqual([['kind', 'watershed']]);

    await getSalmonPopulation(null);
    expect([...new URL(fetchMock.mock.lastCall[0]).searchParams]).toEqual([['overlap', '']]);
});

test('PCEX keeps bracketed list parameters and an explicit zero', async () => {
    await longTermAverageDataRequest(point, ['lowQ05_year', 'highQ95_year'], 'PCIC-HYDRO', 'historical, rcp85', 'yearly', 0);

    const [url, options] = fetchMock.mock.lastCall;
    const { pathname, searchParams } = new URL(url);
    expect(options.method).toBe('GET');
    expect(pathname).toBe('/pcex-api/data');
    expect(searchParams.getAll('variable[]')).toEqual(['lowQ05_year', 'highQ95_year']);
    expect(searchParams.get('emission')).toBe('historical, rcp85');
    expect(searchParams.get('time')).toBe('0');
});

test('geometry switches from GET to multipart POST above the cutoff', async () => {
    const atCutoff = 'x'.repeat(MAXAREALENGTH);
    await fetchAreaJSON('/area', { area: atCutoff }, atCutoff);
    expect(fetchMock.mock.lastCall[1].method).toBe('GET');

    const ring = Array.from({ length: 150 }, (_, i) => [-123 - i / 10000, 49.1234]);
    ring.push(ring[0]);
    const area = { type: 'Polygon', coordinates: [ring] };
    const wkt = geoJSONtoWKT(area);
    expect(wkt.length).toBeGreaterThan(MAXAREALENGTH);

    await getWatersheds(area, 'Sockeye', 'Lake');
    const [scipUrl, scipOptions] = fetchMock.mock.lastCall;
    expect(scipUrl).toBe('https://example.test/scip-api/region');
    expect(scipOptions.method).toBe('POST');
    expect(Object.fromEntries(scipOptions.body)).toEqual({
        kind: 'watershed', overlap: wkt, common_name: 'Sockeye', subgroup: 'Lake',
    });
    expect(new Headers(scipOptions.headers).has('Content-Type')).toBe(false);

    await annualCycleDataRequest(area, 'run/1981-2010', 'flow_month');
    const [pcexUrl, pcexOptions] = fetchMock.mock.lastCall;
    expect(pcexUrl).toBe('https://example.test/pcex-api/timeseries');
    expect(pcexOptions.method).toBe('POST');
    expect(Object.fromEntries(pcexOptions.body)).toEqual({
        id_: 'run/1981-2010', area: wkt, variable: 'flow_month',
    });
});

test('ncWMS keeps existing URL parameters and returns the palette list', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ palettes: ['default', 'psu-viridis'] }));
    await expect(getNcwmsPalettes('daily/flow.nc', 'flow')).resolves.toEqual(['default', 'psu-viridis']);

    const [url] = fetchMock.mock.lastCall;
    expect(Object.fromEntries(new URL(url).searchParams)).toEqual({
        dataset: 'bc', service: 'WMS', request: 'GetMetadata',
        item: 'layerDetails', layerName: 'x/daily/flow.nc/flow',
    });
});

test('public YAML is fetched as text from the configured path', async () => {
    fetchMock.mockResolvedValueOnce(new Response('map: |\n  Select a layer.\n'));
    await expect(getHelpTexts()).resolves.toEqual({ map: 'Select a layer.\n' });
    expect(fetchMock.mock.lastCall[0]).toBe('/scip/app/help.yaml');
});

test('API responses can include plain or empty text', async () => {
    fetchMock.mockResolvedValueOnce(new Response('plain text'));
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(getTaxons()).resolves.toBe('plain text');
    await expect(getTaxons()).resolves.toBe('');
});

test('YAML requests reject on HTTP errors', async () => {
    fetchMock.mockResolvedValueOnce(new Response('missing', { status: 404 }));
    await expect(getHelpTexts()).rejects.toThrow('404');
});
