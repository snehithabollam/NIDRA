import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getReports } from "../services/api";
import "./Alerts.css";

function Alerts() {
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch reports from MongoDB
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await getReports();

        const reports = response.data.reports || [];

        const formattedReports = reports.map((report) => ({
          id: report._id,
          level: report.severity,
          icon:
            report.severity === "High"
              ? "🔴"
              : report.severity === "Medium"
              ? "🟡"
              : "🟢",
          title: report.type,
          location: report.location,
          time: new Date(report.createdAt).toLocaleString(),
          description: report.description,
          reviewed: report.status !== "Active"
        }));

        setAlerts(formattedReports);
      } catch (err) {
        console.error("Failed to fetch reports:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load safety alerts."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const markAsReviewed = (id) => {
    setAlerts(
      alerts.map((alert) =>
        alert.id === id
          ? { ...alert, reviewed: true }
          : alert
      )
    );
  };

  const filteredAlerts =
    filter === "All"
      ? alerts
      : alerts.filter((alert) => alert.level === filter);

  return (
    <div className="alerts-page">

      {/* HEADER */}
      {/* HEADER */}
<div className="alerts-header">

  <div>
    <h1>🚨 Safety Alerts</h1>

    <p>
      Stay informed about reported safety issues.
    </p>
  </div>

  <div className="alerts-header-actions">

    <div className="alert-count">
      {alerts.filter((alert) => !alert.reviewed).length}
      <span>Active</span>
    </div>

    <button
      className="dashboard-button"
      onClick={() => navigate("/dashboard")}
    >
      🏠 Dashboard
    </button>

  </div>

</div>


      {/* FILTERS */}
      <div className="alert-filters">

        {["All", "High", "Medium", "Low"].map((item) => (

          <button
            key={item}
            className={
              filter === item
                ? "filter active"
                : "filter"
            }
            onClick={() => setFilter(item)}
          >
            {item}
          </button>

        ))}

      </div>


      {/* LOADING */}
      {loading && (

        <div className="no-alerts">
          <div>⏳</div>
          <h2>Loading alerts...</h2>
          <p>
            Fetching safety reports from NIDRA.
          </p>
        </div>

      )}


      {/* ERROR */}
      {!loading && error && (

        <div className="no-alerts">

          <div>⚠️</div>

          <h2>Unable to load alerts</h2>

          <p>{error}</p>

          <button
            className="retry-button"
            onClick={() => window.location.reload()}
          >
            🔄 Try Again
          </button>

        </div>

      )}


      {/* ALERTS */}
      {!loading && !error && (

        <div className="alerts-list">

          {filteredAlerts.length === 0 ? (

            <div className="no-alerts">

              <div>✅</div>

              <h2>No safety reports</h2>

              <p>
                No reports are currently available for this filter.
              </p>

            </div>

          ) : (

            filteredAlerts.map((alert) => (

              <div
                className={`alert-card ${alert.level.toLowerCase()} ${
                  alert.reviewed ? "reviewed" : ""
                }`}
                key={alert.id}
              >

                <div className="alert-icon">
                  {alert.icon}
                </div>


                <div className="alert-content">

                  <div className="alert-title-row">

                    <h2>{alert.title}</h2>

                    <span className="risk-badge">
                      {alert.level} Risk
                    </span>

                  </div>


                  <div className="alert-location">
                    📍 {alert.location}
                  </div>


                  <div className="alert-time">
                    🕒 {alert.time}
                  </div>


                  <p>
                    {alert.description}
                  </p>


                  <div className="alert-actions">

                    {!alert.reviewed ? (

                      <button
                        onClick={() =>
                          markAsReviewed(alert.id)
                        }
                      >
                        ✓ Mark as Reviewed
                      </button>

                    ) : (

                      <span className="reviewed-label">
                        ✓ Reviewed
                      </span>

                    )}

                  </div>

                </div>

              </div>

            ))

          )}

        </div>

      )}


      {/* REPORT BUTTON */}
      <div className="report-alert-section">

        <h3>See something unsafe?</h3>

        <p>
          Help improve NIDRA by reporting a safety issue.
        </p>

        <button
          onClick={() => navigate("/report")}
        >
          📢 Report a Safety Issue
        </button>

      </div>


      {/* SAFETY TIP */}
      <div className="safety-tip">

        <div className="tip-icon">
          🛡️
        </div>

        <div>

          <h3>NIDRA Safety Tip</h3>

          <p>
            Safety alerts are based on reports available
            in the NIDRA system. Always use your own
            judgement and contact emergency services
            when necessary.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Alerts;