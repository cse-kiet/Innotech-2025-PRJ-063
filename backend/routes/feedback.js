// backend/routes/feedback.js
const express = require('express');
const router = express.Router();
const feedbackService = require('../services/feedback');

/**
 * POST /api/feedback
 * Submit user feedback for a route
 */
router.post('/', async (req, res, next) => {
    try {
        const { originLat, originLng, destLat, destLng, rating, issues, comment } = req.body;

        if (!originLat || !originLng || !destLat || !destLng || !rating) {
            return res.status(400).json({
                error: 'Missing required fields: originLat, originLng, destLat, destLng, rating'
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                error: 'Rating must be between 1 and 5'
            });
        }

        console.log(`📝 Receiving feedback: ${rating}/5 stars`);
        if (issues && issues.length > 0) {
            console.log(`   Issues reported: ${issues.join(', ')}`);
        }

        const feedbackData = feedbackService.storeFeedback(
            parseFloat(originLat),
            parseFloat(originLng),
            parseFloat(destLat),
            parseFloat(destLng),
            parseInt(rating),
            issues || []
        );

        res.json({
            success: true,
            message: 'Feedback submitted successfully',
            feedback: feedbackData
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/feedback/route
 * Get feedback for a specific route
 */
router.get('/route', async (req, res, next) => {
    try {
        const { originLat, originLng, destLat, destLng } = req.query;

        if (!originLat || !originLng || !destLat || !destLng) {
            return res.status(400).json({
                error: 'Missing required query params: originLat, originLng, destLat, destLng'
            });
        }

        const feedback = feedbackService.getFeedback(
            parseFloat(originLat),
            parseFloat(originLng),
            parseFloat(destLat),
            parseFloat(destLng)
        );

        res.json({
            success: true,
            feedback: feedback || { message: 'No feedback yet for this route' }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/feedback/stats
 * Get all feedback statistics
 */
router.get('/stats', async (req, res, next) => {
    try {
        const stats = feedbackService.getAllFeedbackStats();

        res.json({
            success: true,
            totalRoutes: stats.length,
            stats
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
