import locationsData from './rwandaLocations.json';

// Type definitions matching the JSON structure
export interface LocationData {
    [province: string]: {
        [district: string]: {
            [sector: string]: {
                [cell: string]: string[]; // Array of villages
            };
        };
    };
}

const typedLocationsData = locationsData as LocationData;

// Map user-friendly display names to JSON keys
const PROVINCE_MAPPING: Record<string, string> = {
    'Kigali City': 'Kigali City', // Check if JSON uses 'Kigali' or 'Kigali City' - assume consistency if possible, or key check
    'Northern Province': 'North',
    'Southern Province': 'South',
    'Eastern Province': 'East',
    'Western Province': 'West'
};

const REVERSE_PROVINCE_MAPPING: Record<string, string> = {
    'Kigali City': 'Kigali City',
    'North': 'Northern Province',
    'South': 'Southern Province',
    'East': 'Eastern Province',
    'West': 'Western Province'
};

// Helper for robustness if keys are slightly different
const getJsonKeyForProvince = (displayProvince: string): string => {
    const mapped = PROVINCE_MAPPING[displayProvince];
    if (mapped && typedLocationsData[mapped]) return mapped;
    // Fallback: try finding the key directly if it matches 'Kigali' etc
    const directMatch = Object.keys(typedLocationsData).find(k => k.toLowerCase().includes(displayProvince.toLowerCase().split(' ')[0]));
    return directMatch || displayProvince;
};

export const PROVINCES = Object.keys(typedLocationsData).map(key => REVERSE_PROVINCE_MAPPING[key] || key);

export const getDistricts = (province: string): string[] => {
    const jsonKey = getJsonKeyForProvince(province);
    if (!jsonKey || !typedLocationsData[jsonKey]) return [];
    return Object.keys(typedLocationsData[jsonKey]).sort();
};

export const getSectors = (province: string, district: string): string[] => {
    const jsonKey = getJsonKeyForProvince(province);
    if (!jsonKey || !typedLocationsData[jsonKey] || !typedLocationsData[jsonKey][district]) return [];
    return Object.keys(typedLocationsData[jsonKey][district]).sort();
};

export const getCells = (province: string, district: string, sector: string): string[] => {
    const jsonKey = getJsonKeyForProvince(province);
    if (!jsonKey || !typedLocationsData[jsonKey] || !typedLocationsData[jsonKey][district] || !typedLocationsData[jsonKey][district][sector]) return [];
    return Object.keys(typedLocationsData[jsonKey][district][sector]).sort();
};

export const getVillages = (province: string, district: string, sector: string, cell: string): string[] => {
    const jsonKey = getJsonKeyForProvince(province);
    if (!jsonKey || !typedLocationsData[jsonKey] || !typedLocationsData[jsonKey][district] || !typedLocationsData[jsonKey][district][sector] || !typedLocationsData[jsonKey][district][sector][cell]) return [];
    return typedLocationsData[jsonKey][district][sector][cell].sort();
};

// Legacy exports for compatibility if needed, but functions are preferred
export const DISTRICTS: Record<string, string[]> = {};
// Initialize legacy DISTRICTS map for backward compat if strict strict lookup is needed elsewhere
PROVINCES.forEach(p => {
    DISTRICTS[p] = getDistricts(p);
});

export const SECTORS: Record<string, string[]> = {}; // Hard to map broadly without district content context, try to deprecate usage
