import { MAXAREALENGTH } from '../helpers/GeographyHelpers.js';

function serializeValue(value) {
    if (value instanceof Date) return value.toISOString();
    return typeof value === 'object' ? JSON.stringify(value) : value;
}

function withQuery(url, params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value == null) continue;
        if (Array.isArray(value)) {
            for (const item of value) query.append(`${key}[]`, serializeValue(item));
        } else {
            query.append(key, serializeValue(value));
        }
    }

    const serialized = query.toString();
    if (!serialized) return url;
    const [base] = url.split('#', 1);
    return `${base}${base.includes('?') ? '&' : '?'}${serialized}`;
}

export async function fetchResponse(url, body) {
    const response = await fetch(url, {
        method: body ? 'POST' : 'GET',
        body,
        headers: { Accept: 'application/json, text/plain, */*' },
    });
    if (!response.ok) {
        throw new Error(`Request failed with status code ${response.status}`);
    }
    return response;
}

async function readApiResponse(response) {
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch {
        // Preserve empty and plain-text responses from API endpoints.
        return text;
    }
}

export function fetchJSON(url, params) {
    return fetchResponse(withQuery(url, params)).then(readApiResponse);
}

// Use GET for cacheable requests and multipart POST when WKT is too long
// for the query string.
export function fetchAreaJSON(url, params, wkt) {
    if (wkt.length <= MAXAREALENGTH) return fetchJSON(url, params);

    const body = new FormData();
    for (const [key, value] of Object.entries(params)) {
        body.append(key, value);
    }
    return fetchResponse(url, body).then(readApiResponse);
}
