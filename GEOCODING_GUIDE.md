# Automatic Geocoding for KNN Algorithm

## 🎯 Problem Solved

The KNN algorithm requires **latitude and longitude coordinates** to calculate distances. Instead of manually entering coordinates, the system **automatically derives them** from City/State/Pincode.

---

## 🚀 How It Works

### **Option 1: Automatic During Registration**
When an organization registers with State + City:
```javascript
// User enters in form:
{
  state: "Maharashtra",
  city: "Mumbai",
  pincode: "400001" // optional
}

// System automatically adds:
{
  state: "Maharashtra",
  city: "Mumbai",
  pincode: "400001",
  latitude: 19.0760,  // ✅ Auto-generated
  longitude: 72.8777  // ✅ Auto-generated
}
```

### **Option 2: Automatic During KNN Request**
If coordinates are missing when KNN is called, they're geocoded on-the-fly:
```javascript
// Student requests KNN modules
GET /api/disasters/personalized/knn

// System checks coordinates
if (no coordinates) {
  // Auto-geocode from city/state
  coords = getCoordinates(state, city, pincode);
  // Save to database
  // Continue with KNN algorithm
}
```

---

## 📍 Geocoding Logic

### **Priority Order:**

1. **Exact City Match** (highest priority)
   - "Mumbai" → `(19.0760, 72.8777)`
   - Database has **200+ major Indian cities**

2. **State Capital Fallback** (if city not found)
   - Unknown city in Maharashtra → Uses Mumbai coordinates
   - Covers all 36 states/UTs

3. **Center of India** (last resort)
   - If state also unknown → `(20.5937, 78.9629)`

---

## 🗺️ Supported Cities

### **200+ Major Indian Cities** including:
- **Maharashtra:** Mumbai, Pune, Nagpur, Nashik, Aurangabad
- **Karnataka:** Bengaluru, Mysore, Mangalore, Hubli
- **Tamil Nadu:** Chennai, Coimbatore, Madurai, Tiruchirappalli
- **Gujarat:** Ahmedabad, Surat, Vadodara, Rajkot
- **Rajasthan:** Jaipur, Jodhpur, Udaipur, Kota
- **Uttar Pradesh:** Lucknow, Kanpur, Agra, Varanasi
- **West Bengal:** Kolkata, Howrah, Durgapur, Siliguri
- **Kerala:** Kochi, Thiruvananthapuram, Kozhikode
- **Telangana:** Hyderabad, Warangal, Nizamabad
- **Odisha:** Bhubaneswar, Cuttack, Puri, Rourkela
- And many more...

### **All State Capitals** as fallback

---

## 💻 Implementation Files

### **1. Geocoding Service**
**File:** `backend/src/services/geocoding.service.js`

```javascript
const { getCoordinates } = require('../services/geocoding.service');

// Get coordinates
const coords = getCoordinates('Maharashtra', 'Mumbai');
// Returns: { latitude: 19.0760, longitude: 72.8777, source: 'city' }
```

### **2. Organization Model Hook**
**File:** `backend/src/models/Organization.model.js`

```javascript
// Pre-save hook automatically geocodes
organizationSchema.pre('save', function(next) {
  if (missing coordinates) {
    auto-geocode from city/state
  }
  next();
});
```

### **3. Registration Controller**
**File:** `backend/src/controllers/auth.controller.js`

```javascript
// During organization registration
const locationData = normalizeLocation({ state, city, pincode });
// Automatically includes latitude/longitude
```

---

## 🔧 For Existing Organizations

If you have organizations already registered **without coordinates**, run the migration script:

```bash
node backend/src/utils/migrate-geocode-organizations.js
```

This will:
1. Find all organizations without coordinates
2. Auto-geocode them based on city/state
3. Update database with lat/lng
4. Show summary report

**Output Example:**
```
✅ Connected to MongoDB

📍 Found 15 organizations needing geocoding

✅ ABC School: Mumbai (19.0760, 72.8777)
✅ XYZ College: Pune (18.5204, 73.8567)
✅ PQR Institute: Bengaluru (12.9716, 77.5946)
...

📊 Migration Summary:
   ✅ Successfully geocoded: 15
   ❌ Failed: 0
   📍 Total processed: 15
```

---

## 📝 Form Fields Required

### **For Organization Registration:**

| Field | Required | Purpose |
|-------|----------|---------|
| **State** | ✅ Yes | Primary geocoding |
| **City** | ✅ Yes | Precise geocoding |
| **Pincode** | ❌ Optional | Future enhancement |

### **No Manual Coordinates Needed!**
- Latitude: ❌ Not needed (auto-generated)
- Longitude: ❌ Not needed (auto-generated)

---

## 🎯 Accuracy

| Location Type | Accuracy | Example |
|--------------|----------|---------|
| Major City | **High** (±1km) | Mumbai, Delhi, Bengaluru |
| State Capital | **Good** (city center) | Ranchi, Shimla |
| Unknown City | **State-level** (capital) | Small town in Bihar → Patna |
| Unknown State | **Country-level** (center) | Center of India |

For most educational institutions in cities, accuracy is excellent.

---

## 🔍 Verify Coordinates

**Check what coordinates your organization has:**

```javascript
GET /api/organizations/:id

Response:
{
  "location": {
    "state": "Maharashtra",
    "city": "Mumbai",
    "latitude": 19.0760,
    "longitude": 72.8777
  }
}
```

---

## 🌟 Benefits

1. **No Manual Entry** - Users only need to select State + City from dropdown
2. **Always Works** - Fallback to state capital if city unknown
3. **Automatic Updates** - Old organizations auto-geocoded on first KNN request
4. **Patent Strength** - Shows sophistication in location-based algorithm

---

## 🆘 Troubleshooting

### **Issue: KNN still says "coordinates not available"**
**Solution:** Run migration script to geocode existing organizations

### **Issue: Wrong coordinates for my city**
**Solution:** City might not be in database. System will use state capital (still accurate for most disasters)

### **Issue: Want to add more cities**
**Solution:** Edit `geocoding.service.js` and add to `cityCoordinates` object:
```javascript
'YourCity': { lat: XX.XXXX, lng: YY.YYYY, state: 'YourState' }
```

---

## ✅ Summary

✨ **Just enter State + City** → System handles the rest!

No need for manual latitude/longitude. The geocoding service automatically:
- Maps 200+ cities to precise coordinates
- Falls back to state capitals
- Works with existing organizations
- Enables powerful KNN-based disaster prioritization

Perfect for your final year project patent! 🎓
