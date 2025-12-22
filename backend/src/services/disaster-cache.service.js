/**
 * Disaster Cache Service
 * Manages caching of API disaster data to avoid excessive API calls
 */

const fs = require('fs').promises;
const path = require('path');

const CACHE_DIR = path.join(__dirname, '../data/cache');
const CACHE_FILE = path.join(CACHE_DIR, 'disaster-api-cache.json');
const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

/**
 * Ensure cache directory exists
 */
async function ensureCacheDir() {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
  } catch (error) {
    console.error('Error creating cache directory:', error.message);
  }
}

/**
 * Get cached disaster data
 * @returns {Promise<Object|null>} Cached data or null if expired/missing
 */
async function getCachedDisasters() {
  try {
    const data = await fs.readFile(CACHE_FILE, 'utf8');
    const cache = JSON.parse(data);

    // Check if cache is still valid
    if (Date.now() - cache.timestamp < CACHE_DURATION) {
      console.log('Using cached disaster data (age: ' + 
        Math.round((Date.now() - cache.timestamp) / (24 * 60 * 60 * 1000)) + ' days)');
      return cache.disasters;
    } else {
      console.log('Cache expired, will fetch fresh data');
      return null;
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log('No cache file found, will fetch fresh data');
    } else {
      console.error('Error reading cache:', error.message);
    }
    return null;
  }
}

/**
 * Save disaster data to cache
 * @param {Object} disasters - Disaster data to cache
 * @returns {Promise<boolean>} Success status
 */
async function setCachedDisasters(disasters) {
  try {
    await ensureCacheDir();

    const cache = {
      timestamp: Date.now(),
      lastUpdated: new Date().toISOString(),
      disasters: disasters,
      counts: {
        earthquake: disasters.earthquake?.length || 0,
        cyclone: disasters.cyclone?.length || 0,
        flood: disasters.flood?.length || 0,
        fire: disasters.fire?.length || 0,
        tsunami: disasters.tsunami?.length || 0,
        landslide: disasters.landslide?.length || 0
      }
    };

    await fs.writeFile(CACHE_FILE, JSON.stringify(cache, null, 2));
    console.log('Disaster data cached successfully');
    return true;
  } catch (error) {
    console.error('Error writing cache:', error.message);
    return false;
  }
}

/**
 * Clear cache (force refresh on next request)
 * @returns {Promise<boolean>} Success status
 */
async function clearCache() {
  try {
    await fs.unlink(CACHE_FILE);
    console.log('Cache cleared successfully');
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log('No cache file to clear');
      return true;
    }
    console.error('Error clearing cache:', error.message);
    return false;
  }
}

/**
 * Get cache metadata
 * @returns {Promise<Object|null>} Cache info or null
 */
async function getCacheInfo() {
  try {
    const data = await fs.readFile(CACHE_FILE, 'utf8');
    const cache = JSON.parse(data);

    const ageMs = Date.now() - cache.timestamp;
    const ageDays = Math.floor(ageMs / (24 * 60 * 60 * 1000));
    const isExpired = ageMs >= CACHE_DURATION;

    return {
      exists: true,
      lastUpdated: cache.lastUpdated,
      ageDays: ageDays,
      isExpired: isExpired,
      counts: cache.counts
    };
  } catch (error) {
    return {
      exists: false,
      lastUpdated: null,
      ageDays: null,
      isExpired: true,
      counts: {}
    };
  }
}

module.exports = {
  getCachedDisasters,
  setCachedDisasters,
  clearCache,
  getCacheInfo
};
