// backend/routes/area.js
const express = require('express');
const router = express.Router();
const overpassService = require('../services/overpass');

/**
 * POST /api/area-details
 * Fetch area details (POIs and road attributes) along route
 */
router.post('/', async (req, res, next) => {
    try {
        const { coordinates } = req.body;

        if (!coordinates || !Array.isArray(coordinates) || coordinates.length === 0) {
            return res.status(400).json({
                error: 'Missing or invalid coordinates array'
            });
        }

        console.log(`📍 Fetching area details for ${coordinates.length} points...`);

        // Fetch POIs and road data in parallel
        const [pois, roadData] = await Promise.all([
            overpassService.fetchRoutePOIs(coordinates),
            overpassService.fetchRoadAttributes(coordinates)
        ]);

        res.json({
            success: true,
            pois,
            roadData
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
