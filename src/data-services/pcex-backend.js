import config from '../config.js';
// This file contains functions that make data requests of the
// PCEX API, as well as helper functions that format parameters for or
// responses from the API.
import { fetchAreaJSON, fetchJSON } from './requests.js';
import {map, keys, pick} from 'lodash';
import {geoJSONtoWKT} from '../helpers/GeographyHelpers.js';
import _ from 'lodash';


// The multimeta API lists available netCDF raster files and what each
// contains. Other PCEX endpoints use these file identifiers to retrieve data.

export function getMultimeta(ensemble="scip_bccoast_ungauged_fraser") {
    return fetchJSON(`${config.REACT_APP_PCEX_API_URL}/multimeta`, {
        ensemble_name: ensemble,
    });
}

export function flattenMultimeta(response) {
    // The multimeta API returns an object with an attribute for each 
    // available file. We'd prefer the data as a list of objects, each
    // representing a single file. 
    // The multimeta API also makes allowances for files containing multiple
    // time resolutions or multiple variables by putting those attributes in a 
    // list. This project uses only single variable and resolution per file, so
    // we'll flatten what should be one-item lists into string attributes.
    // also renames some attributes
    const unmodified_attributes = ["institution", "model_id", "model_name", 
                                    "experiment", "ensemble_member", "timescale",
                                    "multi_year_mean", "start_date", "end_date", 
                                    "modtime"];
    
    return map(keys(response), file_id => {
        let file = pick(response[file_id], unmodified_attributes);
        file["run"] = response[file_id].ensemble_member;
        file["file_id"] = file_id;
        if (response[file_id].variables.length > 1){
            console.log(`Warning: File ${file_id} contains multiple variables and will not be used`);
        }
        else {
            const variable_id = keys(response[file_id].variables)[0];
            file["variable_id"] = variable_id;
            file["variable_description"] = response[file_id].variables[variable_id];
            file["units"] = response[file_id].units[variable_id];
            return file;
        }
    })
}

// get more information on a dataset, so that it can be displayed on the map.
export function getMetadata(dataset) {
    return fetchJSON(`${config.REACT_APP_PCEX_API_URL}/metadata`, {
        model_id: dataset,
        extras: 'filepath',
    });
}

// the metadata API returns an object with a single attribute whose key is the file_id
// and whose value is all the other attributes. We'd prefer a one-layer object.
// the API also makes allowances for multiple variables in one file, but since no
// files in this project are formatted that way, flatten lists of variables into single
// attributes.
export function flattenMetadata(response) {
    const unmodified_attributes = ["institution", "model_id", "model_name",
                                    "experiment", "ensemble_member", "modtime",
                                    "filepath", "timescale", "multi_year_mean",
                                    "start_date", "end_date"];
    const file_id = keys(response)[0];
    let metadata = _.pick(response[file_id], unmodified_attributes);
    metadata["file_id"] = file_id;
    const variable_id = keys(response[file_id].variables)[0];
    metadata["variable_id"] = variable_id;
    metadata["variable_description"] = response[file_id].variables[variable_id];
    metadata["units"] = response[file_id].units[variable_id];
    const times = _.values(response[file_id].times);
    metadata["times"] = times.sort();
    return metadata;
}


// Functions for accessing the raster data retrieval APIs, "timeseries" and "data".
// These APIs are accessed with a GET request if possible (to take advantage of
// caching), but will use POST if the area string is too long for GET.

export function annualCycleDataRequest(area, datafile, variable) {
    const wkt = geoJSONtoWKT(area);
    const params = { id_: datafile, area: wkt, variable };
    return fetchAreaJSON(`${config.REACT_APP_PCEX_API_URL}/timeseries`, params, wkt);
}

export function longTermAverageDataRequest(area, variable, model,
                                           emission, timescale, 
                                           time, ensemble_name="scip_bccoast_ungauged_fraser") {
    const wkt = geoJSONtoWKT(area);
    const params = { ensemble_name, model, variable, emission, timescale, time, area: wkt };
    return fetchAreaJSON(`${config.REACT_APP_PCEX_API_URL}/data`, params, wkt);
}


// These queries use the same fixed streamflow ensemble. PCEX expects the
// station as WKT and returns GeoJSON for the selected point.
export function getWatershedStreams(point) {
    return fetchJSON(`${config.REACT_APP_PCEX_API_URL}/streamflow/watershed_streams`, {
        station: geoJSONtoWKT(point),
        ensemble_name: 'fraser_bccoast_watershed',
    });
}

export function getDownstream(point) {
    return fetchJSON(`${config.REACT_APP_PCEX_API_URL}/streamflow/downstream`, {
        station: geoJSONtoWKT(point),
        ensemble_name: 'fraser_bccoast_watershed',
    });
}


// The PCEX watershed endpoint returns the area upstream of the selected point.
// The outlet selector already supplies WKT. SCIP uses "watershed" for the
// predefined regions in its dropdown, so this function is named getUpstream.
export function getUpstream(point) {
    return fetchJSON(`${config.REACT_APP_PCEX_API_URL}/streamflow/watershed`, {
        station: point,
        ensemble_name: 'fraser_bccoast_watershed',
    });
}
