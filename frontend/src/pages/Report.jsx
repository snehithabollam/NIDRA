import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createReport } from "../services/api";
import "./Report.css";

function Report() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    type: "",
    location: "",
    description: "",
    severity: ""
  });

  const [coordinates, setCoordinates] = useState({
    latitude: null,
    longitude: null
  });

  const [locationLoading, setLocationLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Location services are not supported by this browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        setCoordinates({
          latitude,
          longitude
        });

        setFormData((prev) => ({
          ...prev,
          location: `Current Location (${latitude.toFixed(
            6
          )}, ${longitude.toFixed(6)})`
        }));

        setLocationLoading(false);

        alert("📍 Your location has been detected.");
      },
      (error) => {
        console.error("Location error:", error);

        setLocationLoading(false);

        alert(
          "Unable to get your location. Please allow location access."
        );
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.type ||
      !formData.location ||
      !formData.description ||
      !formData.severity
    ) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const response = await createReport({
        ...formData,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      });

      console.log("Report saved:", response.data);

      setSubmitted(true);
    } catch (error) {
      console.error("Report submission error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to submit report"
      );
    }
  };

  const resetForm = () => {
    setFormData({
      type: "",
      location: "",
      description: "",
      severity: ""
    });

    setCoordinates({
      latitude: null,
      longitude: null
    });

    setSubmitted(false);
  };

  return (
    <div className="report-page">

      <div className="report-header">
  <div>
    <h1>📢 Report a Safety Issue</h1>
    <p>
      Help make your community safer by reporting incidents or
      unsafe situations.
    </p>
  </div>

  <button
    className="dashboard-button"
    onClick={() => navigate("/dashboard")}
  >
    🏠 Dashboard
  </button>
</div>

      {!submitted ? (

        <div className="report-layout">

          <div className="report-card">

            <div className="report-card-header">
              <span className="report-icon">🚨</span>

              <div>
                <h2>Submit a Report</h2>
                <p>
                  Provide accurate information about the situation.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">

                <label>What would you like to report?</label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                >
                  <option value="">
                    Select incident type
                  </option>

                  <option value="Suspicious Activity">
                    Suspicious Activity
                  </option>

                  <option value="Harassment">
                    Harassment
                  </option>

                  <option value="Theft">
                    Theft
                  </option>

                  <option value="Unsafe Area">
                    Unsafe Area
                  </option>

                  <option value="Poor Lighting">
                    Poor Lighting
                  </option>

                  <option value="Road Hazard">
                    Road Hazard
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>

              </div>

              <div className="form-group">

                <label>Location</label>

                <div className="location-input">

                  <span>📍</span>

                  <input
                    type="text"
                    name="location"
                    placeholder="Enter incident location"
                    value={formData.location}
                    onChange={handleChange}
                  />

                  <button
                    type="button"
                    className="location-btn"
                    onClick={handleUseMyLocation}
                    disabled={locationLoading}
                  >
                    {locationLoading
                      ? "Detecting..."
                      : "📍 Use My Location"}
                  </button>

                </div>

              </div>

              <div className="form-group">

                <label>Severity</label>

                <div className="severity-options">

                  <label
                    className={
                      formData.severity === "Low"
                        ? "severity selected low"
                        : "severity low"
                    }
                  >
                    <input
                      type="radio"
                      name="severity"
                      value="Low"
                      checked={formData.severity === "Low"}
                      onChange={handleChange}
                    />

                    🟢 Low
                  </label>

                  <label
                    className={
                      formData.severity === "Medium"
                        ? "severity selected medium"
                        : "severity medium"
                    }
                  >
                    <input
                      type="radio"
                      name="severity"
                      value="Medium"
                      checked={formData.severity === "Medium"}
                      onChange={handleChange}
                    />

                    🟡 Medium
                  </label>

                  <label
                    className={
                      formData.severity === "High"
                        ? "severity selected high"
                        : "severity high"
                    }
                  >
                    <input
                      type="radio"
                      name="severity"
                      value="High"
                      checked={formData.severity === "High"}
                      onChange={handleChange}
                    />

                    🔴 High
                  </label>

                </div>

              </div>

              <div className="form-group">

                <label>Description</label>

                <textarea
                  name="description"
                  placeholder="Describe what happened..."
                  rows="5"
                  value={formData.description}
                  onChange={handleChange}
                />

              </div>

              <button
                type="submit"
                className="submit-report"
              >
                🚨 Submit Safety Report
              </button>

            </form>

          </div>

          <div className="report-info">

            <div className="info-card">

              <div className="info-icon">🛡️</div>

              <h2>Why report?</h2>

              <p>
                Your report can help NIDRA identify potentially
                unsafe areas and improve safety information for
                other users.
              </p>

            </div>

            <div className="info-card">

              <div className="info-icon">🔐</div>

              <h2>Report responsibly</h2>

              <p>
                Only submit information that you believe is
                accurate. Avoid sharing unnecessary personal
                information about yourself or others.
              </p>

            </div>

            <div className="info-card emergency-info">

              <div className="info-icon">🚨</div>

              <h2>Emergency?</h2>

              <p>
                NIDRA reports are not a replacement for emergency
                services.
              </p>

              <button
                onClick={() => navigate("/contacts")}
              >
                👥 Emergency Contacts
              </button>

            </div>

          </div>

        </div>

      ) : (

        <div className="report-success">

          <div className="success-icon">
            ✓
          </div>

          <h2>Report Submitted Successfully</h2>

          <p>
            Thank you for helping improve safety information
            within NIDRA.
          </p>

          <div className="success-actions">

            <button onClick={resetForm}>
              📢 Submit Another Report
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate("/alerts")}
            >
              🚨 View Alerts
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Report;