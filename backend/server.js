// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Add process-level error handlers
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

const routeRouter = require('./routes/route');
const areaRouter = require('./routes/area');
const scoreRouter = require('./routes/score');
console.log('✅ Loading feedback router...');
const feedbackRouter = require('./routes/feedback');
console.log('✅ Feedback router loaded successfully');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/route', routeRouter);
app.use('/api/area-details', areaRouter);
app.use('/api/score', scoreRouter);
app.use('/api/feedback', feedbackRouter);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: err.message || 'Internal server error',
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Safe Route API running on http://localhost:${PORT}`);
    console.log(`📍 Overpass delay: ${process.env.OVERPASS_DELAY_MS}ms`);
    console.log(`💾 Cache TTL: ${process.env.CACHE_TTL_HOURS}h`);
});

module.exports = app;
