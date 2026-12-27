
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./SafetyMap.css";

function SafetyMap() {
  const navigate = useNavigate();

  const position = [17.3850, 78.4867];

  return (
    <div className="safety-map-page">

      {/* HEADER */}
      <div className="map-header">
        <div>
          <h1>🗺️ Safety Map</h1>
          <p>
            Explore safety information and incidents around you.
          </p>
        </div>

        <div className="map-header-actions">
          <button
            className="dashboard-button"
            onClick={() => navigate("/dashboard")}
          >
            🏠 Dashboard
          </button>

          <button className="location-button">
            📍 Use My Location
          </button>
        </div>
      </div>

      {/* MAP AND SAFETY PANEL */}
      <div className="map-content">

        <div className="map-container">

          <MapContainer
            center={position}
            zoom={13}
            scrollWheelZoom={true}
            className="map"
          >

            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={position}>
              <Popup>
                📍 Current selected area
              </Popup>
            </Marker>

          </MapContainer>

        </div>

        {/* SAFETY OVERVIEW */}
        <div className="safety-panel">

          <h2>Safety Overview</h2>

          <div className="safety-status">
            <span>🟢</span>
            <div>
              <h3>Area Status</h3>
              <p>Currently appears relatively safe</p>
            </div>
          </div>

          <div className="map-info">
            <h3>🟢 Safe Areas</h3>
            <p>Well-populated and monitored locations.</p>
          </div>

          <div className="map-info">
            <h3>🟡 Caution Areas</h3>
            <p>Locations requiring additional awareness.</p>
          </div>

          <div className="map-info">
            <h3>🔴 Reported Risk</h3>
            <p>Areas with recent safety reports.</p>
          </div>

          <button className="report-button">
            📢 Report an Unsafe Area
          </button>

        </div>

      </div>

    </div>
  );
}

export default SafetyMap;
