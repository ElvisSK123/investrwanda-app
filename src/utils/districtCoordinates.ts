// Approximate center coordinates for all 30 Rwandan Districts
export const districtCoordinates: Record<string, { lat: number; lng: number }> = {
    // Kigali City
    Gasabo: { lat: -1.9328, lng: 30.1345 },
    Kicukiro: { lat: -2.0006, lng: 30.1260 },
    Nyarugenge: { lat: -1.9610, lng: 30.0465 },

    // Eastern Province
    Bugesera: { lat: -2.1812, lng: 30.1804 },
    Gatsibo: { lat: -1.6115, lng: 30.3477 },
    Kayonza: { lat: -1.8906, lng: 30.6548 },
    Kirehe: { lat: -2.2599, lng: 30.6628 },
    Ngoma: { lat: -2.1627, lng: 30.4571 },
    Nyagatare: { lat: -1.2982, lng: 30.3235 },
    Rwamagana: { lat: -1.9487, lng: 30.4357 },

    // Northern Province
    Burera: { lat: -1.4190, lng: 29.8327 },
    Gakenke: { lat: -1.6933, lng: 29.7711 },
    Gicumbi: { lat: -1.6253, lng: 30.0652 },
    Musanze: { lat: -1.4998, lng: 29.6349 },
    Rulindo: { lat: -1.7820, lng: 29.9575 },

    // Southern Province
    Gisagara: { lat: -2.6225, lng: 29.8318 },
    Huye: { lat: -2.5966, lng: 29.7394 },
    Kamonyi: { lat: -1.9806, lng: 29.8973 },
    Muhanga: { lat: -2.0833, lng: 29.7500 },
    Nyamagabe: { lat: -2.4641, lng: 29.4793 },
    Nyanza: { lat: -2.3512, lng: 29.7479 },
    Nyaruguru: { lat: -2.6974, lng: 29.4716 },
    Ruhango: { lat: -2.2359, lng: 29.7749 },

    // Western Province
    Karongi: { lat: -2.1554, lng: 29.3510 },
    Ngororero: { lat: -1.8623, lng: 29.5434 },
    Nyabihu: { lat: -1.6366, lng: 29.5085 },
    Nyamasheke: { lat: -2.3559, lng: 29.1415 },
    Rubavu: { lat: -1.6749, lng: 29.2625 },
    Rusizi: { lat: -2.4827, lng: 28.9100 },
    Rutsiro: { lat: -1.9161, lng: 29.3508 },
};

// Sector-level coordinates for Kigali districts (higher precision for the capital)
const sectorCoordinates: Record<string, Record<string, { lat: number; lng: number }>> = {
    Gasabo: {
        Bumbogo:    { lat: -1.8300, lng: 30.1100 },
        Gatsata:    { lat: -1.8800, lng: 30.0600 },
        Gikomero:   { lat: -1.8200, lng: 30.1400 },
        Gisozi:     { lat: -1.9200, lng: 30.0600 },
        Jabana:     { lat: -1.8500, lng: 30.0800 },
        Jali:       { lat: -1.8700, lng: 30.1400 },
        Kacyiru:    { lat: -1.9400, lng: 30.0740 },
        Kimihurura: { lat: -1.9470, lng: 30.0820 },
        Kimironko:  { lat: -1.9400, lng: 30.1000 },
        Kinyinya:   { lat: -1.9000, lng: 30.0900 },
        Ndera:      { lat: -1.9000, lng: 30.1500 },
        Nduba:      { lat: -1.8400, lng: 30.0800 },
        Remera:     { lat: -1.9530, lng: 30.1050 },
        Rusororo:   { lat: -1.8700, lng: 30.1200 },
        Rutunga:    { lat: -1.8400, lng: 30.0700 },
    },
    Kicukiro: {
        Gahanga:    { lat: -2.0110, lng: 30.1140 },
        Gatenga:    { lat: -1.9650, lng: 30.0860 },
        Gikondo:    { lat: -1.9660, lng: 30.0740 },
        Kagarama:   { lat: -1.9770, lng: 30.0950 },
        Kanombe:    { lat: -1.9580, lng: 30.1350 },
        Kicukiro:   { lat: -1.9700, lng: 30.0870 },
        Kigarama:   { lat: -1.9820, lng: 30.1050 },
        Masaka:     { lat: -2.0050, lng: 30.1420 },
        Niboye:     { lat: -1.9770, lng: 30.0990 },
        Nyarugunga: { lat: -1.9680, lng: 30.1150 },
    },
    Nyarugenge: {
        Gitega:      { lat: -1.9500, lng: 30.0680 },
        Kanyinya:    { lat: -1.9700, lng: 30.0100 },
        Kigali:      { lat: -1.9500, lng: 30.0580 },
        Kimisagara:  { lat: -1.9600, lng: 30.0500 },
        Mageragere:  { lat: -1.9900, lng: 30.0300 },
        Muhima:      { lat: -1.9510, lng: 30.0580 },
        Nyakabanda:  { lat: -1.9600, lng: 30.0560 },
        Nyamirambo:  { lat: -1.9700, lng: 30.0400 },
        Nyarugenge:  { lat: -1.9560, lng: 30.0540 },
        Rwezamenyo:  { lat: -1.9580, lng: 30.0620 },
    },
};

/**
 * Resolve geographic coordinates from a listing's address fields.
 * Tries: DB lat/lng → Sector-level → District-level → Kigali default.
 */
export const getCoordinatesForLocation = (district: string, sector?: string, defaultLat = -1.9441, defaultLng = 30.0619) => {
    // Try sector-level precision first (for Kigali districts)
    if (district && sector && sectorCoordinates[district]?.[sector]) {
        return sectorCoordinates[district][sector];
    }
    // Fall back to district center
    if (district && districtCoordinates[district]) {
        return districtCoordinates[district];
    }
    return { lat: defaultLat, lng: defaultLng };
};
