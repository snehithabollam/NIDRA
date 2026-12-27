import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap
} from "react-leaflet";

import { getReports } from "../services/api";

import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

import "./RoutePlanner.css";

function MapUpdater({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, 14);
    }
  }, [center, map]);

  return null;
}

// Calculate distance between two GPS coordinates in meters
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;

  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;

  const deltaLat = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(deltaLon / 2) ** 2;

  const c =
    2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

// Calculate dynamic safety score
function calculateSafetyScore(routeCoordinates, reports) {
  if (!routeCoordinates.length) {
    return 100;
  }

  let score = 100;

  reports.forEach((report) => {
    // Reports without GPS coordinates cannot be
    // matched against the route.
    if (
      typeof report.latitude !== "number" ||
      typeof report.longitude !== "number"
    ) {
      return;
    }

    let nearestDistance = Infinity;

    // Check report against points along the route
    routeCoordinates.forEach(([routeLat, routeLng]) => {
      const distance = calculateDistance(
        routeLat,
        routeLng,
        report.latitude,
        report.longitude
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
      }
    });

    // Only consider reports within 500 meters
    // of the route.
    if (nearestDistance <= 500) {
      if (report.severity === "High") {
        score -= 20;
      } else if (report.severity === "Medium") {
        score -= 10;
      } else if (report.severity === "Low") {
        score -= 5;
      }
    }
  });

  // Keep score between 0 and 100
  return Math.max(0, Math.min(100, score));
}

function RoutePlanner() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [routeFound, setRouteFound] = useState(false);
  const [destinationCoords, setDestinationCoords] =
    useState(null);

  const [loading, setLoading] = useState(false);

  const [routeCoordinates, setRouteCoordinates] =
    useState([]);

  const [routeDistance, setRouteDistance] =
    useState(null);

  const [routeDuration, setRouteDuration] =
    useState(null);

  // Current GPS location
  const [startCoords, setStartCoords] =
    useState(null);

  const [locationLoading, setLocationLoading] =
    useState(true);

  const [locationError, setLocationError] =
    useState("");

  // Dynamic safety score
  const [safetyScore, setSafetyScore] =
    useState(null);

  const [reports, setReports] = useState([]);

  // ==========================================
  // GET CURRENT LOCATION
  // ==========================================

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError(
        "Geolocation is not supported by your browser."
      );

      setLocationLoading(false);

      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude =
          position.coords.latitude;

        const longitude =
          position.coords.longitude;

        setStartCoords([
          latitude,
          longitude
        ]);

        setLocationLoading(false);

        console.log(
          "Current location:",
          latitude,
          longitude
        );
      },

      (error) => {
        console.error(
          "Location error:",
          error
        );

        setLocationError(
          "Unable to access your location. Please allow location permission."
        );

        setLocationLoading(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }, []);

  // ==========================================
  // LOAD SAFETY REPORTS
  // ==========================================

  useEffect(() => {
    const loadReports = async () => {
      try {
        const response = await getReports();

        setReports(
          response.data.reports || []
        );

        console.log(
          "Safety reports loaded:",
          response.data.reports
        );
      } catch (error) {
        console.error(
          "Unable to load safety reports:",
          error
        );
      }
    };

    loadReports();
  }, []);

  // ==========================================
  // FIND ROUTE
  // ==========================================

  const handleFindRoute = async (e) => {
    e.preventDefault();

    if (!destination.trim()) {
      alert("Please enter a destination");
      return;
    }

    if (!startCoords) {
      alert(
        "Your current location is not available yet."
      );
      return;
    }

    try {
      setLoading(true);

      setRouteFound(false);
      setRouteCoordinates([]);
      setSafetyScore(null);

      // ========================================
      // 1. GEOCODE DESTINATION
      // ========================================

      const geocodeResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          destination
        )}&limit=1`
      );

      const locations =
        await geocodeResponse.json();

      if (!locations.length) {
        alert(
          "Destination not found. Please try another location."
        );

        return;
      }

      const destinationLat =
        parseFloat(locations[0].lat);

      const destinationLng =
        parseFloat(locations[0].lon);

      const destinationPoint = [
        destinationLat,
        destinationLng
      ];

      setDestinationCoords(
        destinationPoint
      );

      // ========================================
      // 2. GET ROAD ROUTE FROM OSRM
      // ========================================

      const routeResponse = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${startCoords[1]},${startCoords[0]};${destinationLng},${destinationLat}?overview=full&geometries=geojson`
      );

      const routeData =
        await routeResponse.json();

      if (
        !routeData.routes ||
        routeData.routes.length === 0
      ) {
        alert(
          "Unable to find a road route."
        );

        return;
      }

      const route =
        routeData.routes[0];

      // ========================================
      // 3. CONVERT ROUTE COORDINATES
      // ========================================

      const coordinates =
        route.geometry.coordinates.map(
          ([lng, lat]) => [lat, lng]
        );

      setRouteCoordinates(
        coordinates
      );

      // ========================================
      // 4. DISTANCE
      // ========================================

      setRouteDistance(
        (route.distance / 1000).toFixed(1)
      );

      // ========================================
      // 5. DURATION
      // ========================================

      setRouteDuration(
        Math.round(
          route.duration / 60
        )
      );

      // ========================================
      // 6. CALCULATE DYNAMIC SAFETY SCORE
      // ========================================

      const calculatedScore =
        calculateSafetyScore(
          coordinates,
          reports
        );

      setSafetyScore(
        calculatedScore
      );

      console.log(
        "Dynamic Safety Score:",
        calculatedScore
      );

      setRouteFound(true);

    } catch (error) {
      console.error(
        "Route search error:",
        error
      );

      alert(
        "Unable to calculate the route."
      );
    } finally {
      setLoading(false);
    }
  };

  const mapCenter =
    destinationCoords || startCoords;

  // ==========================================
  // SAFETY LEVEL
  // ==========================================

  const getSafetyLevel = () => {
    if (safetyScore === null) {
      return "";
    }

    if (safetyScore >= 80) {
      return "LOW RISK";
    }

    if (safetyScore >= 50) {
      return "MEDIUM RISK";
    }

    return "HIGH RISK";
  };

  const getSafetyClass = () => {
    if (safetyScore === null) {
      return "safe-badge";
    }

    if (safetyScore >= 80) {
      return "safe-badge";
    }

    if (safetyScore >= 50) {
      return "medium-risk-badge";
    }

    return "high-risk-badge";
  };

  return (
    <div className="route-page">

      {/* ================= HEADER ================= */}

    {/* ================= HEADER ================= */}

<div className="route-header">
  <div>
    <h1>🧭 Route Planner</h1>
    <p>Find a safer route to your destination.</p>
  </div>

  <button
    className="dashboard-button"
    onClick={() => navigate("/dashboard")}
  >
    🏠 Dashboard
  </button>
</div>

      <div className="route-layout">

        {/* ================= SEARCH CARD ================= */}

        <div className="route-search-card">

          <h2>
            Plan Your Journey
          </h2>

          <form
            onSubmit={handleFindRoute}
          >

            {/* STARTING POINT */}

            <label>
              Starting Point
            </label>

            <div className="input-box">

              <span>
                📍
              </span>

              <input
                type="text"
                value={
                  locationLoading
                    ? "Detecting current location..."
                    : locationError
                    ? "Location unavailable"
                    : "Current Location"
                }
                readOnly
              />

            </div>

            {locationError && (
              <p
                style={{
                  color: "red",
                  fontSize: "13px"
                }}
              >
                {locationError}
              </p>
            )}

            {/* DESTINATION */}

            <label>
              Destination
            </label>

            <div className="input-box">

              <span>
                🔎
              </span>

              <input
                type="text"
                placeholder="Enter destination"
                value={destination}
                onChange={(e) =>
                  setDestination(
                    e.target.value
                  )
                }
              />

            </div>

            {/* FIND ROUTE */}

            <button
              className="find-route-button"
              type="submit"
              disabled={
                loading ||
                !startCoords
              }
            >
              {loading
                ? "Finding..."
                : "🛡️ Find Safe Route"}
            </button>

          </form>

        </div>

        {/* ================= RESULT CARD ================= */}

        <div className="route-result-card">

          {!routeFound ? (

            <div className="empty-route">

              <div className="route-icon">
                🧭
              </div>

              <h2>
                Plan a safer journey
              </h2>

              <p>
                Enter your destination to see
                the route on the map.
              </p>

            </div>

          ) : (

            <div>

              {/* RESULT HEADER */}

              <div className="result-heading">

                <h2>
                  Recommended Route 🛡️
                </h2>

                <span
                  className={getSafetyClass()}
                >
                  {getSafetyLevel()}
                </span>

              </div>

              {/* MAP */}

              <div className="route-map">

                <MapContainer
                  center={mapCenter}
                  zoom={14}
                  style={{
                    height: "400px",
                    width: "100%"
                  }}
                >

                  <MapUpdater
                    center={mapCenter}
                  />

                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {/* CURRENT LOCATION */}

                  <Marker
                    position={startCoords}
                  >

                    <Popup>
                      📍 Your Current Location
                    </Popup>

                  </Marker>

                  {/* DESTINATION */}

                  {destinationCoords && (
                    <Marker
                      position={
                        destinationCoords
                      }
                    >

                      <Popup>
                        🏁 {destination}
                      </Popup>

                    </Marker>
                  )}

                  {/* ROAD ROUTE */}

                  {routeCoordinates.length >
                    0 && (
                    <Polyline
                      positions={
                        routeCoordinates
                      }
                      pathOptions={{
                        weight: 5
                      }}
                    />
                  )}

                </MapContainer>

              </div>

              {/* ROUTE DETAILS */}

              <div className="route-details">

                {/* DISTANCE */}

                <div>

                  <strong>
                    {routeDistance
                      ? `${routeDistance} km`
                      : "--"}
                  </strong>

                  <span>
                    Distance
                  </span>

                </div>

                {/* TIME */}

                <div>

                  <strong>
                    {routeDuration
                      ? `${routeDuration} min`
                      : "--"}
                  </strong>

                  <span>
                    Estimated Time
                  </span>

                </div>

                {/* DYNAMIC SAFETY SCORE */}

                <div>

                  <strong>
                    {safetyScore !== null
                      ? `${safetyScore}/100`
                      : "--"}
                  </strong>

                  <span>
                    Safety Score
                  </span>

                </div>

              </div>

              {/* MESSAGE */}

              <div className="route-message">

                🛡️ Safety score calculated using
                NIDRA safety reports near the
                selected route.

              </div>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default RoutePlanner;