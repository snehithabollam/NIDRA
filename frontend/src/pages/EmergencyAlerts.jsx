import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getEmergencyAlerts,
  updateEmergencyAlertStatus
} from "../services/api";
import "./EmergencyAlerts.css";

function EmergencyAlerts() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await getEmergencyAlerts();
        setAlerts(response.data.alerts || []);
      } catch (error) {
        console.error("Unable to load emergency alerts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);
const handleStatusUpdate = async (id, status) => {
  try {
    const response = await updateEmergencyAlertStatus(id, status);

    setAlerts((prevAlerts) =>
      prevAlerts.map((alert) =>
        alert._id === id
          ? response.data.alert
          : alert
      )
    );
  } catch (error) {
    console.error(
      "Unable to update emergency alert status:",
      error
    );

    alert(
      error.response?.data?.message ||
      "Unable to update alert status."
    );
  }
};
  if (loading) {
    return <p>Loading emergency alerts...</p>;
  }

  return (
    <div className="emergency-alerts-page">
      <div className="emergency-alerts-header">
  <div>
    <h1>🚨 Emergency Alert History</h1>

    <p className="page-description">
      View emergency alerts prepared for your emergency contacts.
    </p>
  </div>

  <button
    className="dashboard-button"
    onClick={() => navigate("/dashboard")}
  >
    🏠 Dashboard
  </button>
</div>
      {alerts.length === 0 ? (
        <div className="no-alerts">
          <h2>🛡️ No emergency alerts</h2>
          <p>Your emergency contact alerts will appear here.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert) => (
            <div className="alert-card" key={alert._id}>
              <div className="alert-card-header">
                <h2>🚨 SOS Emergency</h2>

                <span className={`alert-status ${alert.status.toLowerCase()}`}>
                  {alert.status}
                </span>
              </div>

              <div className="alert-details">
                <p>
                  <strong>👤 Contact:</strong>{" "}
                  {alert.contactName}
                </p>

                <p>
                  <strong>📞 Phone:</strong>{" "}
                  {alert.contactPhone}
                </p>

                <p>
                  <strong>💬 Message:</strong>{" "}
                  {alert.message}
                </p>

                <p>
                  <strong>🕐 Created:</strong>{" "}
                  {new Date(alert.createdAt).toLocaleString()}
                </p>

                <a
                  className="location-button"
                  href={alert.locationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  🗺️ View Emergency Location
                </a>
                <div className="status-actions">
  {alert.status === "Prepared" && (
    <>
      <button
        className="status-button sent-button"
        onClick={() =>
          handleStatusUpdate(alert._id, "Sent")
        }
      >
        ✓ Mark as Sent
      </button>

      <button
        className="status-button failed-button"
        onClick={() =>
          handleStatusUpdate(alert._id, "Failed")
        }
      >
        ✕ Mark as Failed
      </button>
    </>
  )}

  {alert.status === "Sent" && (
    <span className="status-message">
      ✓ Alert marked as sent
    </span>
  )}

  {alert.status === "Failed" && (
    <span className="status-message">
      ✕ Alert marked as failed
    </span>
  )}
</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EmergencyAlerts;