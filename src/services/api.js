// src/services/api.js
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch route from backend
 */
export async function fetchRouteWithDetails(originLat, originLng, destLat, destLng) {
    try {
        console.log('📡 Calling backend API for route...');

        // 1. Get route geometry
        const routeResponse = await fetch(`${API_BASE_URL}/route`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ originLat, originLng, destLat, destLng })
        });

        if (!routeResponse.ok) {
            throw new Error('Failed to fetch route');
        }

        const routeData = await routeResponse.json();
        console.log('✅ Route fetched:', routeData);

        // 2. Get area details (POIs and roads)
        const areaResponse = await fetch(`${API_BASE_URL}/area-details`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ coordinates: routeData.route.geometry })
        });

        if (!areaResponse.ok) {
            throw new Error('Failed to fetch area details');
        }

        const areaData = await areaResponse.json();
        console.log('✅ Area details fetched:', areaData);

        // 3. Calculate safety score (with feedback adjustment)
        const scoreResponse = await fetch(`${API_BASE_URL}/score`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                coordinates: routeData.route.geometry,
                pois: areaData.pois,
                roadData: areaData.roadData,
                timestamp: new Date().toISOString(),
                originLat,
                originLng,
                destLat,
                destLng
            })
        });

        if (!scoreResponse.ok) {
            throw new Error('Failed to calculate safety score');
        }

        const scoreData = await scoreResponse.json();
        console.log('✅ Safety score calculated:', scoreData);

        return {
            route: routeData.route,
            areaDetails: areaData,
            safety: scoreData.safety
        };

    } catch (error) {
        console.error('❌ API Error:', error);
        throw error;
    }
}

/**
 * Health check
 */
export async function checkBackendHealth() {
    try {
        const response = await fetch(API_BASE_URL.replace('/api', '/health'));
        return response.ok;
    } catch {
        return false;
    }
}

/**
 * Submit user feedback for a route
 */
export async function submitRouteFeedback(originLat, originLng, destLat, destLng, rating, issues = [], comment = '') {
    try {
        console.log('📝 Submitting feedback:', rating, 'stars');

        const response = await fetch(`${API_BASE_URL}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                originLat,
                originLng,
                destLat,
                destLng,
                rating,
                issues,
                comment
            })
        });

        if (!response.ok) {
            throw new Error('Failed to submit feedback');
        }

        const data = await response.json();
        console.log('✅ Feedback submitted:', data);

        return data;

    } catch (error) {
        console.error('❌ Feedback submission error:', error);
        throw error;
    }
}
