import config from '../config.js';
// This file offers functions that access config files in the 
// "public" directory.
import { load } from 'js-yaml';
import { fetchResponse } from './requests.js';

async function getYaml(filename) {
    const response = await fetchResponse(`${config.PUBLIC_URL}/${filename}.yaml`);
    return load(await response.text());
}

// accesses whitelists of regions, which are yaml files containing
// lists of regions to display.
export function getWhitelist(whitelist) {
    return getYaml(whitelist);
}

// accesses configuration file of indicator map display options
export function getIndicatorMapOptions() {
    return getYaml('map_indicators');
}

// access and load the config file full of texts for the help popups
export function getHelpTexts() {
    return getYaml('help');
}
