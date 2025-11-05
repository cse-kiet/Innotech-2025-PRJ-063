// backend/services/feedback.js
const NodeCache = require('node-cache');
const crypto = require('crypto');

// In-memory storage for feedback (use Firestore in production)
const feedbackCache = new NodeCache({ stdTTL: 0 }); // Never expire

/**
 * Generate location key from coordinates
 */
function generateLocationKey(lat1, lon1, lat2, lon2) {
    // Round to 3 decimal places (~110m precision)
    const key = `${lat1.toFixed(3)}_${lon1.toFixed(3)}_${lat2.toFixed(3)}_${lon2.toFixed(3)}`;
    return crypto.createHash('md5').update(key).digest('hex');
}

/**
 * Store user feedback
 */
function storeFeedback(originLat, originLng, destLat, destLng, rating, issues = []) {
    const key = generateLocationKey(originLat, originLng, destLat, destLng);

    // Get existing feedback
    let feedbackData = feedbackCache.get(key) || {
        totalRatings: 0,
        sumRatings: 0,
        averageRating: 0,
        issues: {},
        feedbackCount: 0,
        lastUpdated: null
    };

    // Update with new feedback
    feedbackData.totalRatings += 1;
    feedbackData.sumRatings += rating;
    feedbackData.averageRating = feedbackData.sumRatings / feedbackData.totalRatings;
    feedbackData.feedbackCount += 1;
    feedbackData.lastUpdated = new Date().toISOString();

    // Count issues
    issues.forEach(issue => {
        feedbackData.issues[issue] = (feedbackData.issues[issue] || 0) + 1;
    });

    feedbackCache.set(key, feedbackData);

    console.log(`📝 Feedback stored for route: ${key}`);
    console.log(`   Average rating: ${feedbackData.averageRating.toFixed(1)}/5 (${feedbackData.totalRatings} ratings)`);

    return feedbackData;
}

/**
 * Get feedback for a route
 */
function getFeedback(originLat, originLng, destLat, destLng) {
    const key = generateLocationKey(originLat, originLng, destLat, destLng);
    return feedbackCache.get(key) || null;
}

/**
 * Calculate feedback adjustment to safety score
 */
function calculateFeedbackAdjustment(originLat, originLng, destLat, destLng) {
    const feedback = getFeedback(originLat, originLng, destLat, destLng);

    if (!feedback || feedback.totalRatings === 0) {
        return {
            adjustment: 0,
            reason: 'No user feedback yet',
            averageRating: null,
            feedbackCount: 0
        };
    }

    // Calculate adjustment based on average rating
    // Rating scale: 1-5
    // 5 stars = +10 points
    // 4 stars = +5 points
    // 3 stars = 0 points
    // 2 stars = -10 points
    // 1 star = -20 points

    const avgRating = feedback.averageRating;
    let adjustment = 0;

    if (avgRating >= 4.5) {
        adjustment = 10;
    } else if (avgRating >= 3.5) {
        adjustment = 5;
    } else if (avgRating >= 2.5) {
        adjustment = 0;
    } else if (avgRating >= 1.5) {
        adjustment = -10;
    } else {
        adjustment = -20;
    }

    // Additional penalties for specific issues
    if (feedback.issues['poor_lighting'] && feedback.issues['poor_lighting'] > 2) {
        adjustment -= 5;
    }
    if (feedback.issues['safety_concerns'] && feedback.issues['safety_concerns'] > 2) {
        adjustment -= 10;
    }
    if (feedback.issues['bad_roads'] && feedback.issues['bad_roads'] > 2) {
        adjustment -= 5;
    }

    return {
        adjustment,
        reason: `Based on ${feedback.totalRatings} user rating(s): ${avgRating.toFixed(1)}/5`,
        averageRating: avgRating,
        feedbackCount: feedback.totalRatings,
        topIssues: Object.entries(feedback.issues)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([issue, count]) => ({ issue, count }))
    };
}

/**
 * Get all feedback stats
 */
function getAllFeedbackStats() {
    const keys = feedbackCache.keys();
    const stats = keys.map(key => ({
        routeId: key,
        ...feedbackCache.get(key)
    }));

    return stats;
}

/**
 * Clear all feedback (admin only)
 */
function clearAllFeedback() {
    feedbackCache.flushAll();
    console.log('🗑️  All feedback cleared');
}

module.exports = {
    storeFeedback,
    getFeedback,
    calculateFeedbackAdjustment,
    getAllFeedbackStats,
    clearAllFeedback,
    generateLocationKey
};
