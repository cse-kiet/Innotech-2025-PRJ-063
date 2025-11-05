# Safe Route Backend - Testing Guide

## Quick Test with curl (PowerShell)

### 1. Test Route (Connaught Place → India Gate)

```powershell
curl -X POST http://localhost:5000/api/route `
  -H "Content-Type: application/json" `
  -d '{"originLat": 28.6315, "originLng": 77.2167, "destLat": 28.6129, "destLng": 77.2295}'
```

**Expected Response:**

```json
{
  "success": true,
  "route": {
    "geometry": [[28.6315, 77.2167], ...],
    "distance": 5432.1,
    "duration": 876.5,
    "steps": [...]
  }
}
```

### 2. Test Area Details

```powershell
curl -X POST http://localhost:5000/api/area-details `
  -H "Content-Type: application/json" `
  -d '{"coordinates": [[28.6315, 77.2167], [28.6250, 77.2200], [28.6129, 77.2295]]}'
```

**Expected Response:**

```json
{
  "success": true,
  "pois": {
    "police": [{"lat": 28.63, "lon": 77.22, "name": "Police Station"}],
    "hospitals": [...],
    "education": [...],
    ...
  },
  "roadData": {
    "stats": {
      "total": 45,
      "lit": 32,
      "paved": 40
    }
  }
}
```

### 3. Test Safety Score

```powershell
$body = @{
  coordinates = @(
    @(28.6315, 77.2167),
    @(28.6250, 77.2200),
    @(28.6129, 77.2295)
  )
  pois = @{
    police = @(@{lat=28.63; lon=77.22; name="Station"})
    hospitals = @()
    education = @()
    shopping = @()
    worship = @()
    parks = @()
    transport = @()
  }
  roadData = @{
    roads = @()
    stats = @{total=10; lit=8; paved=9}
  }
} | ConvertTo-Json -Depth 10

curl -X POST http://localhost:5000/api/score `
  -H "Content-Type: application/json" `
  -d $body
```

**Expected Response:**

```json
{
  "success": true,
  "safety": {
    "overall": 75,
    "min": 65,
    "max": 85,
    "segments": [...],
    "summary": {
      "rating": "High",
      "tips": ["✅ Well-lit streets..."],
      "bestTime": "Current time is good",
      "policeStations": 5,
      "hospitals": 3,
      "litRoadsPercent": 80
    }
  }
}
```

## Full Integration Test

```powershell
# 1. Get route
$route = curl -X POST http://localhost:5000/api/route `
  -H "Content-Type: application/json" `
  -d '{"originLat": 28.6315, "originLng": 77.2167, "destLat": 28.6129, "destLng": 77.2295}' | ConvertFrom-Json

# 2. Get area details
$area = curl -X POST http://localhost:5000/api/area-details `
  -H "Content-Type: application/json" `
  -d "{\"coordinates\": $($route.route.geometry | ConvertTo-Json)}" | ConvertFrom-Json

# 3. Get safety score
$score = curl -X POST http://localhost:5000/api/score `
  -H "Content-Type: application/json" `
  -d "{\"coordinates\": $($route.route.geometry | ConvertTo-Json), \"pois\": $($area.pois | ConvertTo-Json), \"roadData\": $($area.roadData | ConvertTo-Json)}" | ConvertFrom-Json

Write-Host "Safety Score: $($score.safety.overall)/100"
Write-Host "Rating: $($score.safety.summary.rating)"
```

## Overpass Query Examples

### Query 1: Police & Hospitals (Delhi)

```
[out:json][timeout:25];
(
  node["amenity"="police"](28.5,77.0,28.8,77.4);
  node["amenity"="hospital"](28.5,77.0,28.8,77.4);
);
out center;
```

**Test URL:**
https://overpass-turbo.eu/?Q=%5Bout%3Ajson%5D%5Btimeout%3A25%5D%3B%0A%28%0A%20%20node%5B%22amenity%22%3D%22police%22%5D%2828.5%2C77.0%2C28.8%2C77.4%29%3B%0A%20%20node%5B%22amenity%22%3D%22hospital%22%5D%2828.5%2C77.0%2C28.8%2C77.4%29%3B%0A%29%3B%0Aout%20center%3B&C=28.6;77.2;11

### Query 2: Lit Roads (Central Delhi)

```
[out:json][timeout:25];
way["highway"]["lit"="yes"](28.6,77.1,28.7,77.3);
out geom;
```

**Test URL:**
https://overpass-turbo.eu/?Q=%5Bout%3Ajson%5D%5Btimeout%3A25%5D%3B%0Away%5B%22highway%22%5D%5B%22lit%22%3D%22yes%22%5D%2828.6%2C77.1%2C28.7%2C77.3%29%3B%0Aout%20geom%3B&C=28.65;77.2;12

### Query 3: All Amenities Around Route

```
[out:json][timeout:60];
(
  node["amenity"](around:100,28.6315,77.2167,28.6129,77.2295);
  way["highway"](around:50,28.6315,77.2167,28.6129,77.2295);
);
out geom;
```

## Start Backend

```powershell
cd e:\innotech2025\backend
npm install
npm run dev
```

Server runs on: http://localhost:5000

## Health Check

```powershell
curl http://localhost:5000/health
```
