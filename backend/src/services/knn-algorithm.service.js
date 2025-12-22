/**
 * KNN (K-Nearest Neighbors) Algorithm Service
 * Location-based disaster risk prioritization using distance-weighted historical data
 */

const fs = require('fs').promises;
const path = require('path');

/**
 * Calculate Haversine distance between two coordinates
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lng1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lng2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
function calculateHaversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const toRadians = (deg) => deg * (Math.PI / 180);

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Find K nearest disasters of a specific type
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @param {Array} disasters - Array of disaster events
 * @param {number} K - Number of neighbors to consider
 * @returns {Array} K nearest disasters with distances
 */
function findKNearestDisasters(userLat, userLng, disasters, K = 20) {
  // Calculate distance to each disaster
  const disastersWithDistance = disasters.map(disaster => ({
    ...disaster,
    distance: calculateHaversineDistance(
      userLat, 
      userLng, 
      disaster.location.lat, 
      disaster.location.lng
    )
  }));

  // Sort by distance and take K nearest
  return disastersWithDistance
    .sort((a, b) => a.distance - b.distance)
    .slice(0, K);
}

/**
 * Calculate KNN risk score for a specific disaster type
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @param {Array} disasters - Array of disaster events of specific type
 * @param {Object} options - Configuration options
 * @returns {Object} Risk score and analysis
 */
function calculateKNNRiskScore(userLat, userLng, disasters, options = {}) {
  const {
    K = 20,
    maxDistance = 500, // Maximum distance to consider (km)
    recencyDecayYears = 10 // Exponential decay period for recency
  } = options;

  if (!disasters || disasters.length === 0) {
    return {
      score: 0,
      count: 0,
      nearestDistance: null,
      analysis: 'No historical data available'
    };
  }

  const nearestDisasters = findKNearestDisasters(userLat, userLng, disasters, K);
  
  // Filter by maximum distance
  const relevantDisasters = nearestDisasters.filter(d => d.distance <= maxDistance);

  if (relevantDisasters.length === 0) {
    return {
      score: 0,
      count: 0,
      nearestDistance: nearestDisasters[0]?.distance || null,
      analysis: `Nearest event is ${Math.round(nearestDisasters[0]?.distance || 0)}km away (beyond ${maxDistance}km threshold)`
    };
  }

  let totalScore = 0;
  let totalWeight = 0;
  const currentYear = new Date().getFullYear();

  relevantDisasters.forEach(disaster => {
    // Distance weighting: closer = more important
    // Using inverse distance with smoothing factor
    const distanceWeight = 1 / (1 + disaster.distance / 100);

    // Recency weighting: recent = more important
    // Exponential decay over time
    const disasterYear = new Date(disaster.date).getFullYear();
    const yearsAgo = currentYear - disasterYear;
    const recencyWeight = Math.exp(-yearsAgo / recencyDecayYears);

    // Severity weighting: normalize to 0-1 scale
    const severityWeight = (disaster.severity || 5) / 10;

    // Combined weight
    const weight = distanceWeight * recencyWeight * severityWeight;

    // Score contribution (scale to 0-100)
    totalScore += weight * 100;
    totalWeight += weight;
  });

  const normalizedScore = totalWeight > 0 ? totalScore / totalWeight : 0;

  return {
    score: Math.round(normalizedScore * 10) / 10, // Round to 1 decimal
    count: relevantDisasters.length,
    nearestDistance: Math.round(relevantDisasters[0].distance),
    mostRecentYear: Math.max(...relevantDisasters.map(d => new Date(d.date).getFullYear())),
    analysis: `${relevantDisasters.length} events within ${maxDistance}km, nearest at ${Math.round(relevantDisasters[0].distance)}km`
  };
}

/**
 * Load manual disaster datasets
 * @returns {Promise<Object>} Object containing all manual disaster data
 */
async function loadManualDisasterData() {
  const dataDir = path.join(__dirname, '../data');
  
  try {
    const [stampedes, heatwaveZones, droughtData, avalanches] = await Promise.all([
      fs.readFile(path.join(dataDir, 'historical-stampedes.json'), 'utf8'),
      fs.readFile(path.join(dataDir, 'heatwave-risk-zones.json'), 'utf8'),
      fs.readFile(path.join(dataDir, 'drought-frequency.json'), 'utf8'),
      fs.readFile(path.join(dataDir, 'historical-avalanches.json'), 'utf8')
    ]);

    return {
      stampede: JSON.parse(stampedes),
      heatwave: JSON.parse(heatwaveZones),
      drought: JSON.parse(droughtData),
      avalanche: JSON.parse(avalanches)
    };
  } catch (error) {
    console.error('Error loading manual disaster data:', error.message);
    return {
      stampede: [],
      heatwave: {},
      drought: {},
      avalanche: []
    };
  }
}

/**
 * Calculate heatwave risk score based on zone data
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @param {string} state - User's state
 * @param {Object} heatwaveData - Heatwave zone data
 * @returns {Object} Heatwave risk score
 */
function calculateHeatwaveRiskScore(userLat, userLng, state, heatwaveData) {
  const stateData = heatwaveData.states?.[state];
  
  if (!stateData) {
    return {
      score: 20, // Default moderate risk for unmapped states
      count: 0,
      nearestDistance: null,
      analysis: 'State not in high heatwave risk database'
    };
  }

  // Base score from state risk level
  const riskLevelScores = {
    'EXTREME': 95,
    'VERY_HIGH': 80,
    'HIGH': 65,
    'MODERATE_HIGH': 50,
    'MODERATE': 35
  };

  let baseScore = riskLevelScores[stateData.riskLevel] || 40;

  // Find nearest vulnerable district
  if (stateData.vulnerableDistricts) {
    const distances = stateData.vulnerableDistricts.map(district => ({
      name: district.name,
      distance: calculateHaversineDistance(userLat, userLng, district.lat, district.lng)
    }));

    const nearest = distances.sort((a, b) => a.distance - b.distance)[0];

    // Increase score if within 100km of vulnerable district
    if (nearest.distance < 100) {
      baseScore += (100 - nearest.distance) / 10;
    }

    return {
      score: Math.min(baseScore, 100),
      count: stateData.vulnerableDistricts.length,
      nearestDistance: Math.round(nearest.distance),
      analysis: `${stateData.riskLevel} risk state, nearest hotspot: ${nearest.name} (${Math.round(nearest.distance)}km)`
    };
  }

  return {
    score: baseScore,
    count: 0,
    nearestDistance: null,
    analysis: `${stateData.riskLevel} risk state`
  };
}

/**
 * Calculate drought risk score based on regional frequency data
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @param {string} state - User's state
 * @param {Object} droughtData - Drought frequency data
 * @returns {Object} Drought risk score
 */
function calculateDroughtRiskScore(userLat, userLng, state, droughtData) {
  const regions = droughtData.regions || {};
  
  // Find relevant region by state or nearest district
  let bestMatch = null;
  let minDistance = Infinity;

  Object.entries(regions).forEach(([regionName, regionData]) => {
    if (regionData.state && regionData.state.includes(state)) {
      regionData.districts.forEach(district => {
        const distance = calculateHaversineDistance(
          userLat, userLng, district.lat, district.lng
        );
        
        if (distance < minDistance) {
          minDistance = distance;
          bestMatch = {
            regionName,
            district: district.name,
            frequency: district.frequency,
            severity: regionData.severity,
            distance
          };
        }
      });
    }
  });

  if (!bestMatch) {
    return {
      score: 25, // Default low-moderate risk
      count: 0,
      nearestDistance: null,
      analysis: 'Not in mapped drought-prone region'
    };
  }

  // Score based on drought frequency (0-1) and severity (1-10)
  const score = (bestMatch.frequency * 70) + (bestMatch.severity * 3);

  return {
    score: Math.round(score),
    count: 1,
    nearestDistance: Math.round(bestMatch.distance),
    analysis: `${bestMatch.regionName} region, ${Math.round(bestMatch.frequency * 100)}% drought frequency`
  };
}

/**
 * Calculate comprehensive KNN risk scores for all disaster types
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @param {string} state - User's state
 * @param {Object} allDisasterData - Combined API + manual disaster data
 * @returns {Promise<Array>} Sorted array of disasters with KNN scores
 */
async function calculateAllKNNScores(userLat, userLng, state, allDisasterData) {
  const manualData = await loadManualDisasterData();
  
  const disasterTypes = [
    'earthquake', 'cyclone', 'flood', 'fire', 
    'tsunami', 'landslide', 'stampede', 
    'heatwave', 'drought', 'avalanche'
  ];

  const scores = [];

  for (const type of disasterTypes) {
    let result;

    if (type === 'heatwave') {
      result = calculateHeatwaveRiskScore(userLat, userLng, state, manualData.heatwave);
    } else if (type === 'drought') {
      result = calculateDroughtRiskScore(userLat, userLng, state, manualData.drought);
    } else {
      const disasters = allDisasterData[type] || manualData[type] || [];
      result = calculateKNNRiskScore(userLat, userLng, disasters, {
        K: 20,
        maxDistance: type === 'tsunami' ? 200 : 500,
        recencyDecayYears: 10
      });
    }

    scores.push({
      type,
      ...result
    });
  }

  // Sort by score descending
  return scores.sort((a, b) => b.score - a.score);
}

module.exports = {
  calculateHaversineDistance,
  findKNearestDisasters,
  calculateKNNRiskScore,
  calculateAllKNNScores,
  loadManualDisasterData
};
