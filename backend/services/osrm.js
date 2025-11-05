// backend/services/osrm.js
const axios = require('axios');
const cache = require('./cache');

const OSRM_ENDPOINT = 'https://router.project-osrm.org/route/v1/driving/';

/**
 * Fetch route from OSRM
 */
async function fetchRoute(originLng, originLat, destLng, destLat) {
    // Check cache
    const cacheKey = cache.generateKey({
        origin: [originLng, originLat],
        dest: [destLng, destLat],
        type: 'route'
    });

    const cached = cache.get(cacheKey);
    if (cached) {
        console.log('💾 Cache hit for route');
        return cached;
    }

    const url = `${OSRM_ENDPOINT}${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`;

    try {
        console.log('🛣️  Fetching route from OSRM...');
        const response = await axios.get(url, { timeout: 10000 });

        if (response.data.code !== 'Ok' || !response.data.routes || !response.data.routes[0]) {
            throw new Error('No route found');
        }

        const route = response.data.routes[0];

        const result = {
            geometry: route.geometry.coordinates.map(coord => [coord[1], coord[0]]), // [lat, lng]
            distance: route.distance, // meters
            duration: route.duration, // seconds
            steps: route.legs[0].steps.map(step => ({
                distance: step.distance,
                duration: step.duration,
                instruction: step.maneuver?.instruction || '',
                name: step.name || 'Unnamed road'
            }))
        };

        console.log(`✅ Route found: ${(result.distance / 1000).toFixed(2)} km, ${(result.duration / 60).toFixed(0)} min`);

        // Cache for 12 hours
        cache.set(cacheKey, result);

        return result;

    } catch (error) {
        console.error('❌ OSRM error:', error.message);
        throw error;
    }
}

/**
 * Simplify polyline (reduce points for performance)
 */
function simplifyPolyline(coordinates, tolerance = 0.0001) {
    if (coordinates.length <= 50) return coordinates;

    // Douglas-Peucker algorithm (simple version)
    const simplified = [coordinates[0]];

    for (let i = 1; i < coordinates.length - 1; i += Math.ceil(coordinates.length / 50)) {
        simplified.push(coordinates[i]);
    }

    simplified.push(coordinates[coordinates.length - 1]);

    return simplified;
}

module.exports = {
    fetchRoute,
    simplifyPolyline
};
