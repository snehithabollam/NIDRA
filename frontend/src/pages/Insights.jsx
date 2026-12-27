import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getEmergencies,
  getReports,
  getContacts,
  getEmergencyAlerts
} from "../services/api";
import "./Insights.css";

function Insights() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    emergencies: 0,
    reports: 0,
    contacts: 0,
    emergencyAlerts: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadInsights = async () => {
      try {
        const [
          emergenciesResponse,
          reportsResponse,
          contactsResponse,
          alertsResponse
        ] = await Promise.all([
          getEmergencies(),
          getReports(),
          getContacts(),
          getEmergencyAlerts()
        ]);

        setStats({
          emergencies:
            emergenciesResponse.data.count ??
            emergenciesResponse.data.emergencies?.length ??
            0,

          reports:
            reportsResponse.data.count ??
            reportsResponse.data.reports?.length ??
            0,

          contacts:
            contactsResponse.data.count ??
            contactsResponse.data.contacts?.length ??
            0,

          emergencyAlerts:
            alertsResponse.data.count ??
            alertsResponse.data.alerts?.length ??
            0
        });
      } catch (error) {
        console.error("Unable to load insights:", error);
      } finally {
        setLoading(false);
      }
    };

    loadInsights();
  }, []);

  if (loading) {
    return (
      <div className="insights-page">
        <h1>📊 NIDRA Insights</h1>
        <p>Loading your safety insights...</p>
      </div>
    );
  }

  return (
    <div className="insights-page">
      <div className="insights-header">
  <div>
    <h1>📊 NIDRA Insights</h1>
    <p>
      A quick overview of your safety activity.
    </p>
  </div>

  <button
    className="dashboard-button"
    onClick={() => navigate("/dashboard")}
  >
    🏠 Dashboard
  </button>
</div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🚨</div>
          <div>
            <h2>{stats.emergencies}</h2>
            <p>SOS Emergencies</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📢</div>
          <div>
            <h2>{stats.reports}</h2>
            <p>Safety Reports</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div>
            <h2>{stats.contacts}</h2>
            <p>Emergency Contacts</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🛡️</div>
          <div>
            <h2>{stats.emergencyAlerts}</h2>
            <p>Emergency Alerts</p>
          </div>
        </div>
      </div>

      <div className="insights-section">
        <h2>🛡️ Safety Overview</h2>

        <div className="overview-card">
          <p>
            NIDRA is monitoring your safety activity and keeping
            your emergency information organized.
          </p>

          <div className="overview-items">
            <div>
              <strong>Emergency readiness</strong>
              <span>
                {stats.contacts > 0
                  ? "✓ Emergency contacts configured"
                  : "⚠️ Add emergency contacts"}
              </span>
            </div>

            <div>
              <strong>Safety reporting</strong>
              <span>
                {stats.reports > 0
                  ? `✓ ${stats.reports} report(s) submitted`
                  : "No safety reports yet"}
              </span>
            </div>

            <div>
              <strong>SOS activity</strong>
              <span>
                {stats.emergencies > 0
                  ? `${stats.emergencies} SOS event(s) recorded`
                  : "No SOS events recorded"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="insights-section">
        <h2>💡 Safety Reminder</h2>

        <div className="reminder-card">
          <p>
            Keep your emergency contacts updated and make sure
            your phone has location access when using NIDRA's
            emergency features.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Insights;