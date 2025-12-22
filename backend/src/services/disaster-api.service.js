/**
 * Disaster API Service
 * Integrates with external APIs to fetch real disaster data
 * APIs: USGS (Earthquake), GDACS (Cyclone/Flood/Tsunami), NASA EONET (Fire), NASA Landslide
 */

const axios = require('axios');

// API Configuration
const APIS = {
  USGS: {
    BASE_URL: 'https://earthquake.usgs.gov/fdsnws/event/1/query',
    INDIA_BOUNDS: {
      minLatitude: 8,
      maxLatitude: 37,
      minLongitude: 68,
      maxLongitude: 97
    }
  },
  GDACS: {
    BASE_URL: 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH'
  },
  NASA_EONET: {
    BASE_URL: 'https://eonet.gsfc.nasa.gov/api/v3/events'
  },
  NASA_LANDSLIDE: {
    BASE_URL: 'https://data.nasa.gov/resource/dd9e-wu2v.json'
  }
};

/**
 * Fetch earthquake data from USGS
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {number} minMagnitude - Minimum magnitude (default: 3.5)
 * @returns {Promise<Array>} Array of earthquake events
 */
async function fetchUSGSEarthquakes(startDate = '2000-01-01', minMagnitude = 3.5) {
  try {
    const response = await axios.get(APIS.USGS.BASE_URL, {
      params: {
        format: 'geojson',
        starttime: startDate,
        endtime: new Date().toISOString().split('T')[0],
        minlatitude: APIS.USGS.INDIA_BOUNDS.minLatitude,
        maxlatitude: APIS.USGS.INDIA_BOUNDS.maxLatitude,
        minlongitude: APIS.USGS.INDIA_BOUNDS.minLongitude,
        maxlongitude: APIS.USGS.INDIA_BOUNDS.maxLongitude,
        minmagnitude: minMagnitude,
        orderby: 'time'
      },
      timeout: 30000
    });

    return parseUSGSResponse(response.data);
  } catch (error) {
    console.error('USGS API Error:', error.message);
    return [];
  }
}

/**
 * Parse USGS GeoJSON response
 */
function parseUSGSResponse(data) {
  if (!data.features) return [];

  return data.features.map(feature => ({
    id: feature.id,
    name: feature.properties.place || 'Unnamed Earthquake',
    type: 'earthquake',
    date: new Date(feature.properties.time).toISOString().split('T')[0],
    location: {
      lat: feature.geometry.coordinates[1],
      lng: feature.geometry.coordinates[0],
      depth: feature.geometry.coordinates[2]
    },
    magnitude: feature.properties.mag,
    severity: calculateEarthquakeSeverity(feature.properties.mag),
    deaths: 0, // USGS doesn't provide casualty data
    affected: 0,
    source: 'USGS'
  }));
}

/**
 * Calculate severity scale (1-10) from earthquake magnitude
 */
function calculateEarthquakeSeverity(magnitude) {
  if (magnitude >= 8.0) return 10;
  if (magnitude >= 7.0) return 9;
  if (magnitude >= 6.0) return 7;
  if (magnitude >= 5.0) return 5;
  if (magnitude >= 4.0) return 3;
  return 1;
}

/**
 * Fetch cyclone, flood, and tsunami data from GDACS
 * @param {string} eventType - 'TC' (cyclone), 'FL' (flood), 'TS' (tsunami)
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @returns {Promise<Array>} Array of disaster events
 */
async function fetchGDACSDisasters(eventType = null, startDate = '2004-01-01') {
  try {
    const params = {
      fromdate: startDate,
      todate: new Date().toISOString().split('T')[0]
    };

    if (eventType) {
      params.eventtype = eventType;
    }

    const response = await axios.get(APIS.GDACS.BASE_URL, {
      params,
      timeout: 30000
    });

    return parseGDACSResponse(response.data, eventType);
  } catch (error) {
    console.error('GDACS API Error:', error.message);
    return [];
  }
}

/**
 * Parse GDACS response (handles both XML and JSON)
 */
function parseGDACSResponse(data, eventType) {
  // GDACS returns RSS/XML, need to parse accordingly
  // For now, return empty array - implement XML parsing if needed
  console.warn('GDACS parsing not fully implemented - returns RSS/XML format');
  return [];
}

/**
 * Fetch wildfire data from NASA EONET
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @returns {Promise<Array>} Array of fire events
 */
async function fetchNASAFires(startDate = '2000-01-01') {
  try {
    const response = await axios.get(APIS.NASA_EONET.BASE_URL, {
      params: {
        category: 'wildfires',
        start: startDate,
        bbox: `${APIS.USGS.INDIA_BOUNDS.minLongitude},${APIS.USGS.INDIA_BOUNDS.minLatitude},${APIS.USGS.INDIA_BOUNDS.maxLongitude},${APIS.USGS.INDIA_BOUNDS.maxLatitude}`,
        status: 'all'
      },
      timeout: 30000
    });

    return parseNASAEONETResponse(response.data, 'fire');
  } catch (error) {
    console.error('NASA EONET API Error:', error.message);
    return [];
  }
}

/**
 * Parse NASA EONET response
 */
function parseNASAEONETResponse(data, disasterType) {
  if (!data.events) return [];

  return data.events.map(event => {
    // Get the most recent coordinate
    const geometry = event.geometry[event.geometry.length - 1];
    const coords = geometry.coordinates;

    return {
      id: event.id,
      name: event.title,
      type: disasterType,
      date: geometry.date.split('T')[0],
      location: {
        lat: coords[1],
        lng: coords[0]
      },
      severity: 5, // Default severity for fires
      deaths: 0,
      affected: 0,
      source: 'NASA EONET'
    };
  });
}

/**
 * Fetch landslide data from NASA Landslide API
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @returns {Promise<Array>} Array of landslide events
 */
async function fetchNASALandslides(startDate = '2000-01-01') {
  try {
    // NASA uses Socrata API - different query format
    const response = await axios.get(APIS.NASA_LANDSLIDE.BASE_URL, {
      params: {
        $where: `event_date >= '${startDate}' AND country_name = 'India'`,
        $limit: 5000,
        $order: 'event_date DESC'
      },
      timeout: 30000
    });

    return parseNASALandslideResponse(response.data);
  } catch (error) {
    console.error('NASA Landslide API Error:', error.message);
    return [];
  }
}

/**
 * Parse NASA Landslide response
 */
function parseNASALandslideResponse(data) {
  if (!Array.isArray(data)) return [];

  return data
    .filter(event => event.latitude && event.longitude)
    .map(event => ({
      id: event.event_id || `landslide_${event.event_date}`,
      name: event.location_description || 'Landslide Event',
      type: 'landslide',
      date: event.event_date?.split('T')[0] || '2000-01-01',
      location: {
        lat: parseFloat(event.latitude),
        lng: parseFloat(event.longitude),
        state: event.admin_division_name,
        district: event.location_description
      },
      severity: calculateLandslideSeverity(event.fatality_count),
      deaths: parseInt(event.fatality_count) || 0,
      affected: parseInt(event.injury_count) || 0,
      trigger: event.landslide_trigger,
      source: 'NASA Landslide'
    }));
}

/**
 * Calculate landslide severity based on fatalities
 */
function calculateLandslideSeverity(fatalities) {
  const deaths = parseInt(fatalities) || 0;
  if (deaths >= 100) return 10;
  if (deaths >= 50) return 8;
  if (deaths >= 10) return 6;
  if (deaths >= 5) return 4;
  if (deaths > 0) return 3;
  return 2;
}

/**
 * Fetch all API disaster data
 * @returns {Promise<Object>} Object with arrays for each disaster type
 */
async function fetchAllDisasterData() {
  console.log('Fetching disaster data from all APIs...');

  const [earthquakes, fires, landslides] = await Promise.all([
    fetchUSGSEarthquakes('2000-01-01', 3.5),
    fetchNASAFires('2010-01-01'),
    fetchNASALandslides('2000-01-01')
  ]);

  // GDACS requires separate calls for each disaster type
  // Commented out for now as GDACS returns XML format
  // const cyclones = await fetchGDACSDisasters('TC', '2004-01-01');
  // const floods = await fetchGDACSDisasters('FL', '2004-01-01');
  // const tsunamis = await fetchGDACSDisasters('TS', '2004-01-01');

  console.log(`Fetched: ${earthquakes.length} earthquakes, ${fires.length} fires, ${landslides.length} landslides`);

  return {
    earthquake: earthquakes,
    fire: fires,
    landslide: landslides,
    cyclone: [], // Placeholder until GDACS XML parsing implemented
    flood: [],   // Placeholder
    tsunami: []  // Placeholder
  };
}

module.exports = {
  fetchUSGSEarthquakes,
  fetchGDACSDisasters,
  fetchNASAFires,
  fetchNASALandslides,
  fetchAllDisasterData
};
