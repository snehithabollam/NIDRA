import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Journey.css";

function Journey() {
  const navigate = useNavigate();
  const [journeyActive, setJourneyActive] = useState(false);
  const [destination, setDestination] = useState("");

  const handleStartJourney = (e) => {
    e.preventDefault();

    if (!destination.trim()) {
      alert("Please enter your destination");
      return;
    }

    setJourneyActive(true);
  };

  const handleEndJourney = () => {
    setJourneyActive(false);
    setDestination("");
  };

  return (
    <div className="journey-page">

      {/* HEADER */}
      {/* HEADER */}
<div className="journey-header">
  <div>
    <h1>🚶 Journey</h1>
    <p>Stay connected and monitored throughout your journey.</p>
  </div>

  <div className="journey-header-actions">
    {journeyActive && (
      <div className="journey-status">
        <span className="status-dot"></span>
        Journey Active
      </div>
    )}

    <button
      className="dashboard-button"
      onClick={() => navigate("/dashboard")}
    >
      🏠 Dashboard
    </button>
  </div>
</div>

      {!journeyActive ? (

        /* START JOURNEY */
        <div className="start-journey-layout">

          <div className="journey-start-card">

            <div className="journey-big-icon">
              🚶
            </div>

            <h2>Start a Safe Journey</h2>

            <p>
              Enter your destination and NIDRA will help you
              stay aware throughout your journey.
            </p>

            <form onSubmit={handleStartJourney}>

              <label>Destination</label>

              <div className="destination-input">
                <span>📍</span>

                <input
                  type="text"
                  placeholder="Where are you going?"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>

              <button type="submit" className="start-button">
                🚀 Start Journey
              </button>

            </form>

          </div>


          <div className="journey-info-card">

            <h2>How NIDRA protects your journey</h2>

            <div className="journey-feature">
              <span>📍</span>
              <div>
                <h3>Location Monitoring</h3>
                <p>
                  Your journey location can be monitored while
                  the journey is active.
                </p>
              </div>
            </div>

            <div className="journey-feature">
              <span>🚨</span>
              <div>
                <h3>Safety Alerts</h3>
                <p>
                  Receive important safety information during
                  your journey.
                </p>
              </div>
            </div>

            <div className="journey-feature">
              <span>👥</span>
              <div>
                <h3>Trusted Contacts</h3>
                <p>
                  Your trusted contacts can eventually be
                  notified when needed.
                </p>
              </div>
            </div>

          </div>

        </div>

      ) : (

        /* ACTIVE JOURNEY */
        <div className="active-journey-layout">

          <div className="journey-map-card">

            <div className="map-placeholder">
              <span>🗺️</span>
              <h2>Journey Map</h2>
              <p>
                Live location tracking will appear here.
              </p>
            </div>

          </div>


          <div className="journey-control-card">

            <div className="active-icon">
              🚶
            </div>

            <h2>Journey in Progress</h2>

            <div className="destination-display">
              <span>📍</span>
              <div>
                <small>Destination</small>
                <strong>{destination}</strong>
              </div>
            </div>

            <div className="journey-stats">

              <div>
                <strong>0.0 km</strong>
                <span>Distance</span>
              </div>

              <div>
                <strong>0 min</strong>
                <span>Duration</span>
              </div>

              <div>
                <strong>Safe</strong>
                <span>Status</span>
              </div>

            </div>

            <div className="journey-safety">
              🛡️ <strong>NIDRA Safety Monitoring Active</strong>
              <p>
                Safety monitoring will continue until you
                end the journey.
              </p>
            </div>

            <button
              className="end-button"
              onClick={handleEndJourney}
            >
              🛑 End Journey
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Journey;