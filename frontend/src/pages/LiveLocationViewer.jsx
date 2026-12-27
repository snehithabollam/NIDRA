
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Popup,
  useMap
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./LiveLocationViewer.css";
import { getSharedLiveLocation } from "../services/api";

// Move the map when new GPS coordinates arrive
function MapUpdater({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    map.panTo([latitude, longitude], {
      animate: true,
      duration: 1
    });
  }, [latitude, longitude, map]);

  return null;
}

// Button to recenter the map
function RecenterButton({ latitude, longitude }) {
  const map = useMap();

  return (
    <button
      type="button"
      className="map-recenter-button"
      onClick={() => map.setView([latitude, longitude], 16)}
    >
      📍 Recenter Location
    </button>
  );
}

function LiveLocationViewer() {
  const navigate = useNavigate();
  const [sessionInput, setSessionInput] = useState("");
  const [sessionId, setSessionId] = useState("");

  const [location, setLocation] = useState(null);
  const [ownerName, setOwnerName] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  // Location freshness states
  const [freshness, setFreshness] = useState("offline");
  const [secondsSinceUpdate, setSecondsSinceUpdate] = useState(null);

  // Fetch the authorized user's shared location
  useEffect(() => {
    if (!sessionId) return;

    let isMounted = true;

    const fetchLocation = async () => {
      try {
        const response = await getSharedLiveLocation(sessionId);

        if (!isMounted) return;

        const data = response.data;
        const session = data.session || data;
        const sharedLocation = session.location || data.location;

        if (
          !sharedLocation ||
          !Number.isFinite(Number(sharedLocation.latitude)) ||
          !Number.isFinite(Number(sharedLocation.longitude))
        ) {
          setLocation(null);
          setError("The owner has not shared a GPS location yet.");
          setStatus("");
          return;
        }

        setLocation({
          latitude: Number(sharedLocation.latitude),
          longitude: Number(sharedLocation.longitude),
          accuracy:
            sharedLocation.accuracy != null
              ? Number(sharedLocation.accuracy)
              : null
        });

        setOwnerName(session.owner?.name || "NIDRA User");
        setLastUpdated(session.updatedAt || data.updatedAt || "");
        setError("");
        setStatus("Location received successfully.");

      } catch (err) {
        if (!isMounted) return;

        setLocation(null);
        setStatus("");

        setError(
          err.response?.data?.message ||
          "Unable to retrieve location. Check your session ID and authorization."
        );

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    setLoading(true);
    fetchLocation();

    // Refresh location every 5 seconds
    const interval = setInterval(fetchLocation, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [sessionId]);

  // Check how recently the server received a location update
  useEffect(() => {
    const checkFreshness = () => {
      if (!lastUpdated) {
        setFreshness("offline");
        setSecondsSinceUpdate(null);
        return;
      }

      const timestamp = new Date(lastUpdated).getTime();

      if (!Number.isFinite(timestamp)) {
        setFreshness("offline");
        setSecondsSinceUpdate(null);
        return;
      }

      const seconds = Math.max(
        0,
        Math.floor((Date.now() - timestamp) / 1000)
      );

      setSecondsSinceUpdate(seconds);

      if (seconds <= 15) {
        setFreshness("live");
      } else if (seconds <= 60) {
        setFreshness("delayed");
      } else {
        setFreshness("offline");
      }
    };

    checkFreshness();

    const timer = setInterval(checkFreshness, 1000);

    return () => clearInterval(timer);
  }, [lastUpdated]);

  const handleViewLocation = (e) => {
    e.preventDefault();

    const id = sessionInput.trim();

    if (!id) {
      setError("Please enter a sharing session ID.");
      return;
    }

    setLocation(null);
    setOwnerName("");
    setLastUpdated("");
    setFreshness("offline");
    setSecondsSinceUpdate(null);
    setError("");
    setStatus("");
    setLoading(true);
    setSessionId(id);
  };

  return (
    <div className="live-viewer-container">

      <div className="live-viewer-header">
  <div>
    <h1>📍 View Shared Live Location</h1>
    <p>
      Securely view the live location shared with
      your NIDRA account.
    </p>
  </div>

  <button
    className="dashboard-button"
    onClick={() => navigate("/dashboard")}
  >
    🏠 Dashboard
  </button>
</div>

      <div className="live-viewer-card">
        <form onSubmit={handleViewLocation}>
          <label htmlFor="sessionId">
            Sharing Session ID
          </label>

          <input
            id="sessionId"
            type="text"
            value={sessionInput}
            onChange={(e) => setSessionInput(e.target.value)}
            placeholder="Enter sharing session ID"
          />

          <button
            type="submit"
            className="live-viewer-button"
            disabled={loading}
          >
            {loading ? "Connecting..." : "View Live Location"}
          </button>
        </form>

        {error && (
          <div className="live-viewer-error">
            {error}
          </div>
        )}

        {status && (
          <div className="live-viewer-status">
            🟢 {status}
          </div>
        )}
      </div>

      {location && (
        <>
          <div className="live-viewer-info">

            <p>
              <strong>Sharing with:</strong> {ownerName}
            </p>

            <p>
              <strong>Location status:</strong>{" "}
              <span className={`location-freshness ${freshness}`}>
                {freshness === "live"
                  ? "🟢 Live"
                  : freshness === "delayed"
                  ? "🟡 Delayed"
                  : "🔴 Offline"}
              </span>
            </p>

            <p>
              <strong>Seconds since update:</strong>{" "}
              {secondsSinceUpdate !== null
                ? `${secondsSinceUpdate} seconds`
                : "Unavailable"}
            </p>

            <p>
              <strong>Latitude:</strong> {location.latitude}
            </p>

            <p>
              <strong>Longitude:</strong> {location.longitude}
            </p>

            <p>
              <strong>GPS accuracy:</strong>{" "}
              {location.accuracy != null &&
              Number.isFinite(location.accuracy)
                ? `${Math.round(location.accuracy)} metres`
                : "Not available"}
            </p>

            <p>
              <strong>Last server update:</strong>{" "}
              {lastUpdated
                ? new Date(lastUpdated).toLocaleString()
                : "Not available"}
            </p>

            <p>
              <strong>Refresh interval:</strong> Every 5 seconds
            </p>

          </div>

          <div className="live-viewer-map">
            <MapContainer
              center={[location.latitude, location.longitude]}
              zoom={16}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapUpdater
                latitude={location.latitude}
                longitude={location.longitude}
              />

              <RecenterButton
                latitude={location.latitude}
                longitude={location.longitude}
              />

              {location.accuracy != null &&
                Number.isFinite(location.accuracy) &&
                location.accuracy > 0 && (
                  <Circle
                    center={[location.latitude, location.longitude]}
                    radius={location.accuracy}
                    pathOptions={{
                      color: "#0284c7",
                      fillColor: "#38bdf8",
                      fillOpacity: 0.15,
                      weight: 2
                    }}
                  />
                )}

              <CircleMarker
                center={[location.latitude, location.longitude]}
                radius={12}
                pathOptions={{
                  color: "#0284c7",
                  fillColor: "#38bdf8",
                  fillOpacity: 0.9
                }}
              >
                <Popup>
                  {ownerName}'s shared location
                </Popup>
              </CircleMarker>

            </MapContainer>
          </div>

          <p className="live-viewer-map-note">
            The blue circle represents the approximate GPS
            accuracy area. It is not an exact boundary.
          </p>
        </>
      )}

    </div>
  );
}

export default LiveLocationViewer;
