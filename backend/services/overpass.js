// backend/services/overpass.js
const axios = require('axios');
const cache = require('./cache');

const OVERPASS_ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.openstreetmap.ru/api/interpreter'
];

let currentEndpointIndex = 0;
let lastRequestTime = 0;

/**
 * Rate-limited Overpass request with fallback
 */
async function queryOverpass(query) {
    // Rate limiting
    const now = Date.now();
    const delay = parseInt(process.env.OVERPASS_DELAY_MS) || 1000;
    const timeSinceLastRequest = now - lastRequestTime;

    if (timeSinceLastRequest < delay) {
        await new Promise(resolve => setTimeout(resolve, delay - timeSinceLastRequest));
    }

    lastRequestTime = Date.now();

    // Try endpoints with fallback
    for (let attempt = 0; attempt < OVERPASS_ENDPOINTS.length; attempt++) {
        const endpoint = OVERPASS_ENDPOINTS[currentEndpointIndex];

        try {
            console.log(`📡 Querying Overpass: ${endpoint}`);
            const response = await axios.post(endpoint, `data=${encodeURIComponent(query)}`, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': `${process.env.APP_NAME}/1.0 (${process.env.USER_AGENT_EMAIL})`
                },
                timeout: 30000
            });

            console.log(`✅ Overpass success: ${response.data.elements?.length || 0} elements`);
            return response.data;

        } catch (error) {
            console.error(`❌ Overpass failed (${endpoint}):`, error.message);
            currentEndpointIndex = (currentEndpointIndex + 1) % OVERPASS_ENDPOINTS.length;

            if (attempt === OVERPASS_ENDPOINTS.length - 1) {
                throw new Error('All Overpass endpoints failed');
            }
        }
    }
}

/**
 * Fetch POIs along route (police, hospitals, etc.)
 */
async function fetchRoutePOIs(coordinates) {
    // Create bounding box from coordinates
    const lats = coordinates.map(c => c[0]);
    const lngs = coordinates.map(c => c[1]);

    const minLat = Math.min(...lats) - 0.03; // ~3km buffer
    const maxLat = Math.max(...lats) + 0.03;
    const minLng = Math.min(...lngs) - 0.03;
    const maxLng = Math.max(...lngs) + 0.03;

    // Check cache
    const cacheKey = cache.generateKey({ bbox: [minLat, minLng, maxLat, maxLng], type: 'pois' });
    const cached = cache.get(cacheKey);
    if (cached) {
        console.log('💾 Cache hit for POIs');
        return cached;
    }

    const query = `
    [out:json][timeout:60];
    (
      node["amenity"="police"](${minLat},${minLng},${maxLat},${maxLng});
      node["amenity"="hospital"](${minLat},${minLng},${maxLat},${maxLng});
      node["amenity"="clinic"](${minLat},${minLng},${maxLat},${maxLng});
      node["amenity"="college"](${minLat},${minLng},${maxLat},${maxLng});
      node["amenity"="school"](${minLat},${minLng},${maxLat},${maxLng});
      node["amenity"="university"](${minLat},${minLng},${maxLat},${maxLng});
      node["shop"="mall"](${minLat},${minLng},${maxLat},${maxLng});
      node["shop"="supermarket"](${minLat},${minLng},${maxLat},${maxLng});
      node["amenity"="place_of_worship"](${minLat},${minLng},${maxLat},${maxLng});
      node["leisure"="park"](${minLat},${minLng},${maxLat},${maxLng});
      node["public_transport"="station"](${minLat},${minLng},${maxLat},${maxLng});
      node["railway"="station"](${minLat},${minLng},${maxLat},${maxLng});
    );
    out center;
  `;

    const data = await queryOverpass(query);

    // Group by type
    const pois = {
        police: [],
        hospitals: [],
        education: [],
        shopping: [],
        worship: [],
        parks: [],
        transport: []
    };

    data.elements.forEach(element => {
        const poi = {
            lat: element.lat,
            lon: element.lon,
            name: element.tags?.name || 'Unnamed',
            type: element.tags?.amenity || element.tags?.shop || element.tags?.leisure
        };

        if (element.tags?.amenity === 'police') {
            pois.police.push(poi);
        } else if (['hospital', 'clinic'].includes(element.tags?.amenity)) {
            pois.hospitals.push(poi);
        } else if (['college', 'school', 'university'].includes(element.tags?.amenity)) {
            pois.education.push(poi);
        } else if (['mall', 'supermarket'].includes(element.tags?.shop)) {
            pois.shopping.push(poi);
        } else if (element.tags?.amenity === 'place_of_worship') {
            pois.worship.push(poi);
        } else if (element.tags?.leisure === 'park') {
            pois.parks.push(poi);
        } else if (['station'].includes(element.tags?.public_transport) || element.tags?.railway === 'station') {
            pois.transport.push(poi);
        }
    });

    // Cache result
    cache.set(cacheKey, pois);

    return pois;
}

/**
 * Fetch road attributes along route
 */
async function fetchRoadAttributes(coordinates) {
    const lats = coordinates.map(c => c[0]);
    const lngs = coordinates.map(c => c[1]);

    const minLat = Math.min(...lats) - 0.005;
    const maxLat = Math.max(...lats) + 0.005;
    const minLng = Math.min(...lngs) - 0.005;
    const maxLng = Math.max(...lngs) + 0.005;

    // Check cache
    const cacheKey = cache.generateKey({ bbox: [minLat, minLng, maxLat, maxLng], type: 'roads' });
    const cached = cache.get(cacheKey);
    if (cached) {
        console.log('💾 Cache hit for roads');
        return cached;
    }

    const query = `
    [out:json][timeout:60];
    way["highway"](${minLat},${minLng},${maxLat},${maxLng});
    out geom;
  `;

    const data = await queryOverpass(query);

    const roads = data.elements.map(way => ({
        id: way.id,
        highway: way.tags?.highway,
        lit: way.tags?.lit,
        surface: way.tags?.surface,
        maxspeed: way.tags?.maxspeed,
        lanes: way.tags?.lanes,
        name: way.tags?.name,
        geometry: way.geometry
    }));

    // Calculate statistics
    const stats = {
        total: roads.length,
        lit: roads.filter(r => r.lit === 'yes').length,
        paved: roads.filter(r => ['paved', 'asphalt', 'concrete'].includes(r.surface)).length,
        highwayTypes: roads.reduce((acc, r) => {
            acc[r.highway] = (acc[r.highway] || 0) + 1;
            return acc;
        }, {})
    };

    const result = { roads, stats };
    cache.set(cacheKey, result);

    return result;
}

module.exports = {
    fetchRoutePOIs,
    fetchRoadAttributes,
    queryOverpass
};
