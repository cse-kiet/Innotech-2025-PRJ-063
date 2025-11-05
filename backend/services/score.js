// backend/services/score.js
const SunCalc = require('suncalc');

/**
 * Calculate distance between two points (Haversine)
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // meters
}

/**
 * Count POIs within radius
 */
function countPOIsNearPoint(lat, lon, pois, radiusMeters) {
    return pois.filter(poi => {
        const distance = calculateDistance(lat, lon, poi.lat, poi.lon);
        return distance <= radiusMeters;
    }).length;
}

/**
 * Determine if it's daytime
 */
function isDaytime(lat, lon, timestamp = new Date()) {
    const times = SunCalc.getTimes(timestamp, lat, lon);
    const now = timestamp.getTime();
    return now >= times.sunrise.getTime() && now <= times.sunset.getTime();
}

/**
 * Score road quality
 */
function scoreRoadQuality(highwayType) {
    const scores = {
        'motorway': 15,
        'trunk': 15,
        'primary': 12,
        'secondary': 10,
        'tertiary': 8,
        'residential': 6,
        'service': 3,
        'unclassified': 3,
        'default': 5
    };

    return scores[highwayType] || scores.default;
}

/**
 * Score lighting
 */
function scoreLighting(litValue, isDaytime) {
    if (isDaytime) return 10; // Always good in daytime

    if (['yes', 'automatic', '24/7'].includes(litValue)) {
        return 10;
    }

    return 0;
}

/**
 * Score surface quality
 */
function scoreSurface(surface) {
    const scores = {
        'paved': 5,
        'asphalt': 5,
        'concrete': 4,
        'cobblestone': 3,
        'unpaved': 2,
        'gravel': 2,
        'default': 3
    };

    return scores[surface] || scores.default;
}

/**
 * Calculate safety score for a route segment
 */
function calculateSegmentScore(segment, pois, roadData, timestamp = new Date()) {
    const { lat, lon } = segment;

    // 1. Police Score (0-15)
    const policeNearby = countPOIsNearPoint(lat, lon, pois.police, 2000); // 2km
    const policeScore = Math.min(15, policeNearby * 3);

    // 2. Hospital Score (0-10)
    const hospitalsNearby = countPOIsNearPoint(lat, lon, pois.hospitals, 3000); // 3km
    const hospitalScore = Math.min(10, hospitalsNearby * 2);

    // 3. Road Quality (0-15)
    const nearbyRoad = findNearestRoad(lat, lon, roadData.roads);
    const roadQualityScore = nearbyRoad ? scoreRoadQuality(nearbyRoad.highway) : 5;

    // 4. Lighting Score (0-10)
    const isDaytimeNow = isDaytime(lat, lon, timestamp);
    const lightingScore = nearbyRoad ? scoreLighting(nearbyRoad.lit, isDaytimeNow) : (isDaytimeNow ? 10 : 3);

    // 5. Time of Day Bonus (0-10)
    const hour = timestamp.getHours();
    let timeScore = 10;
    if (hour >= 6 && hour < 20) {
        timeScore = 10; // Daytime
    } else if (hour >= 20 && hour < 22) {
        timeScore = 7; // Evening
    } else {
        timeScore = 3 + (lightingScore > 0 ? 5 : 0); // Night
    }

    // 6. Surface Quality (0-5)
    const surfaceScore = nearbyRoad ? scoreSurface(nearbyRoad.surface) : 3;

    // 7. Activity Score (0-10) - based on nearby amenities
    const totalAmenities =
        pois.education.length +
        pois.shopping.length +
        pois.transport.length +
        pois.worship.length;
    const activityScore = Math.min(10, totalAmenities / 5);

    // Calculate total (base 40 + components)
    const total = 40 + policeScore + hospitalScore + roadQualityScore +
        lightingScore + timeScore + surfaceScore + activityScore;

    // Normalize to 0-100
    const normalized = Math.min(100, Math.max(0, total));

    return {
        score: Math.round(normalized),
        breakdown: {
            police: policeScore,
            hospital: hospitalScore,
            roadQuality: roadQualityScore,
            lighting: lightingScore,
            timeOfDay: timeScore,
            surface: surfaceScore,
            activity: activityScore
        },
        details: {
            policeCount: policeNearby,
            hospitalCount: hospitalsNearby,
            roadType: nearbyRoad?.highway || 'unknown',
            isLit: nearbyRoad?.lit === 'yes',
            isDaytime: isDaytimeNow
        }
    };
}

/**
 * Find nearest road to a point
 */
function findNearestRoad(lat, lon, roads) {
    let nearest = null;
    let minDistance = Infinity;

    roads.forEach(road => {
        if (!road.geometry) return;

        road.geometry.forEach(point => {
            const distance = calculateDistance(lat, lon, point.lat, point.lon);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = road;
            }
        });
    });

    return nearest;
}

/**
 * Calculate overall route safety
 */
function calculateRouteSafety(coordinates, pois, roadData, timestamp = new Date(), feedbackAdjustment = null) {
    // Sample route (don't score every point)
    const sampleInterval = Math.ceil(coordinates.length / 20); // Max 20 samples
    const samples = [];

    for (let i = 0; i < coordinates.length; i += sampleInterval) {
        samples.push({
            index: i,
            lat: coordinates[i][0],
            lon: coordinates[i][1]
        });
    }

    // Add last point if not included
    if (samples[samples.length - 1].index !== coordinates.length - 1) {
        samples.push({
            index: coordinates.length - 1,
            lat: coordinates[coordinates.length - 1][0],
            lon: coordinates[coordinates.length - 1][1]
        });
    }

    // Score each sample
    const scoredSegments = samples.map(segment => ({
        ...segment,
        ...calculateSegmentScore(segment, pois, roadData, timestamp)
    }));

    // Overall statistics
    const scores = scoredSegments.map(s => s.score);
    let avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const minScore = Math.min(...scores);
    const maxScore = Math.max(...scores);

    // Apply feedback adjustment to overall score
    if (feedbackAdjustment && feedbackAdjustment.adjustment !== 0) {
        avgScore += feedbackAdjustment.adjustment;
        avgScore = Math.min(100, Math.max(0, avgScore)); // Keep within 0-100
        console.log(`📊 Score adjusted by ${feedbackAdjustment.adjustment} points based on user feedback`);
        console.log(`   Reason: ${feedbackAdjustment.reason}`);
    }

    return {
        overall: Math.round(avgScore),
        min: minScore,
        max: maxScore,
        segments: scoredSegments,
        feedbackAdjustment: feedbackAdjustment || null,
        summary: generateSafetySummary(avgScore, pois, roadData, timestamp, feedbackAdjustment)
    };
}

/**
 * Generate safety summary and recommendations
 */
function generateSafetySummary(score, pois, roadData, timestamp, feedbackAdjustment = null) {
    const hour = timestamp.getHours();
    const isNight = hour >= 22 || hour < 6;

    let rating, tips;

    if (score >= 80) {
        rating = 'High';
        tips = [
            '✅ Well-lit streets and safe areas',
            '✅ Good police and hospital coverage',
            '✅ Recommended for all travelers'
        ];
    } else if (score >= 60) {
        rating = 'Medium';
        tips = [
            '⚠️ Generally safe but stay alert',
            '⚠️ Avoid isolated areas if traveling alone',
            '⚠️ Keep emergency contacts ready'
        ];
    } else {
        rating = 'Low';
        tips = [
            '🚨 Exercise caution on this route',
            '🚨 Consider traveling during daylight',
            '🚨 Share your location with contacts',
            '🚨 Have emergency numbers ready'
        ];
    }

    if (isNight && score < 70) {
        tips.push('🌙 Travel in groups during night hours');
    }

    // Add feedback-based tips
    if (feedbackAdjustment && feedbackAdjustment.feedbackCount > 0) {
        if (feedbackAdjustment.adjustment < 0) {
            tips.push(`⚠️ ${feedbackAdjustment.feedbackCount} user(s) reported safety concerns on this route`);
            if (feedbackAdjustment.topIssues && feedbackAdjustment.topIssues.length > 0) {
                feedbackAdjustment.topIssues.forEach(issue => {
                    if (issue.issue === 'poor_lighting') tips.push('💡 Users reported poor lighting');
                    if (issue.issue === 'safety_concerns') tips.push('🚨 Users reported safety concerns');
                    if (issue.issue === 'bad_roads') tips.push('🛣️ Users reported bad road conditions');
                });
            }
        } else if (feedbackAdjustment.adjustment > 0) {
            tips.push(`✅ ${feedbackAdjustment.feedbackCount} user(s) rated this route positively`);
        }
    }

    return {
        rating,
        tips,
        bestTime: isNight ? '6 AM - 8 PM (Daytime)' : 'Current time is good',
        policeStations: pois.police.length,
        hospitals: pois.hospitals.length,
        litRoadsPercent: Math.round((roadData.stats.lit / roadData.stats.total) * 100)
    };
}

module.exports = {
    calculateSegmentScore,
    calculateRouteSafety,
    isDaytime,
    calculateDistance
};
