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

export const getCoordinatesForLocation = (district: string, defaultLat = -1.9441, defaultLng = 30.0619) => {
    if (district && districtCoordinates[district]) {
        return districtCoordinates[district];
    }
    return { lat: defaultLat, lng: defaultLng };
};
