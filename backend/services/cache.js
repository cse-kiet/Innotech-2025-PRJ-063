// backend/services/cache.js
const NodeCache = require('node-cache');
const crypto = require('crypto');

const cache = new NodeCache({
    stdTTL: (process.env.CACHE_TTL_HOURS || 12) * 3600,
    checkperiod: 600,
    useClones: false
});

/**
 * Generate cache key from coordinates or polyline
 */
function generateKey(data) {
    const hash = crypto.createHash('md5')
        .update(JSON.stringify(data))
        .digest('hex');
    return hash;
}

/**
 * Get from cache
 */
function get(key) {
    if (process.env.ENABLE_CACHE === 'false') return null;
    return cache.get(key);
}

/**
 * Set in cache
 */
function set(key, value, ttl) {
    if (process.env.ENABLE_CACHE === 'false') return false;
    return cache.set(key, value, ttl);
}

/**
 * Cache statistics
 */
function getStats() {
    return cache.getStats();
}

/**
 * Clear cache
 */
function clear() {
    return cache.flushAll();
}

module.exports = {
    generateKey,
    get,
    set,
    getStats,
    clear
};
