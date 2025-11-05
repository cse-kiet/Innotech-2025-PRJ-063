// backend/routes/route.js
const express = require('express');
const router = express.Router();
const osrmService = require('../services/osrm');

/**
 * POST /api/route
 * Calculate route between two points
 */
router.post('/', async (req, res, next) => {
    try {
        const { originLat, originLng, destLat, destLng } = req.body;

        if (!originLat || !originLng || !destLat || !destLng) {
            return res.status(400).json({
                error: 'Missing required fields: originLat, originLng, destLat, destLng'
            });
        }

        const route = await osrmService.fetchRoute(
            parseFloat(originLng),
            parseFloat(originLat),
            parseFloat(destLng),
            parseFloat(destLat)
        );

        res.json({
            success: true,
            route
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
