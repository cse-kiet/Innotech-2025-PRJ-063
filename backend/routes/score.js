// backend/routes/score.js
const express = require('express');
const router = express.Router();
const scoreService = require('../services/score');
const feedbackService = require('../services/feedback');

/**
 * POST /api/score
 * Calculate safety score for route
 */
router.post('/', async (req, res, next) => {
    try {
        const { coordinates, pois, roadData, timestamp, originLat, originLng, destLat, destLng } = req.body;

        if (!coordinates || !pois || !roadData) {
            return res.status(400).json({
                error: 'Missing required fields: coordinates, pois, roadData'
            });
        }

        const time = timestamp ? new Date(timestamp) : new Date();

        console.log(`🔒 Calculating safety score for ${coordinates.length} points...`);

        // Get feedback adjustment if origin/destination provided
        let feedbackAdjustment = null;
        if (originLat && originLng && destLat && destLng) {
            feedbackAdjustment = feedbackService.calculateFeedbackAdjustment(
                parseFloat(originLat),
                parseFloat(originLng),
                parseFloat(destLat),
                parseFloat(destLng)
            );

            if (feedbackAdjustment.feedbackCount > 0) {
                console.log(`📊 Found ${feedbackAdjustment.feedbackCount} user feedback(s) for this route`);
                console.log(`   Average rating: ${feedbackAdjustment.averageRating.toFixed(1)}/5`);
                console.log(`   Score adjustment: ${feedbackAdjustment.adjustment > 0 ? '+' : ''}${feedbackAdjustment.adjustment}`);
            }
        }

        const safety = scoreService.calculateRouteSafety(
            coordinates,
            pois,
            roadData,
            time,
            feedbackAdjustment
        );

        res.json({
            success: true,
            safety
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
