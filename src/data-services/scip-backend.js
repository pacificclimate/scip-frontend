import config from '../config.js';
// This file contains functions that make data requests of the 
// SCIP API, which handles named locations and salmon populations.

import { fetchAreaJSON, fetchJSON } from './requests.js';
import {geoJSONtoWKT} from '../helpers/GeographyHelpers.js';

// All API calls in this file use GET requests if there is no overlap
// parameter or the overlap parameter is short. If the overlap parameter is
// longer than MAXAREALENGTH; a POST request is used instead. This is
// due to the informal 4096 character limit on URL length; a long
// overlap parameter can make the whole URL too long.
// The exception is getTaxons, which does not take an overlap parameter.

export function getSalmonPopulation(region) {
    const wkt = geoJSONtoWKT(region);
    return fetchAreaJSON(`${config.REACT_APP_SCIP_API_URL}/population`, { overlap: wkt }, wkt);
}

// function that does the work of putting together queries for
// the "region" API.
function getRegions(kind, overlap=null, common_name = null, subgroup = null) {
    const wkt = geoJSONtoWKT(overlap);
    const params = { kind };
    if (overlap) {
        params.overlap = wkt;
    }
    if (common_name) {
        params.common_name = common_name;
        if (subgroup) {
            params.subgroup = subgroup;
        }
    }
    return fetchAreaJSON(`${config.REACT_APP_SCIP_API_URL}/region`, params, wkt);
}

export function getWatersheds(overlap = null, common_name = null, subgroup = null) {
    return getRegions('watershed', overlap, common_name, subgroup);
}

export function getBasins(overlap = null) {
    return getRegions('basin', overlap);
}

export function getConservationUnits(overlap = null, common_name = null, subgroup = null) {
    return getRegions('conservation_unit', overlap, common_name, subgroup);
}

export function getTaxons() {
    return fetchJSON(`${config.REACT_APP_SCIP_API_URL}/taxon`);
}
