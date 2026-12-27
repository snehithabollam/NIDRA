import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import {
  createEmergency,
  getEmergencies,
  cancelEmergency,
  createNotification,
  getNotifications,
  markNotificationRead,
  getContacts,
  createEmergencyAlert
} from "../services/api";
function Dashboard() {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout of NIDRA?"
    );

    if (!confirmed) return;

    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("email");

    navigate("/login", { replace: true });
  };
  const [sosLoading, setSosLoading] = useState(false);
const [emergencies, setEmergencies] = useState([]);
const [emergencyLoading, setEmergencyLoading] = useState(true);
const [notifications, setNotifications] = useState([]);
const [notificationOpen, setNotificationOpen] = useState(false);
const [notificationLoading, setNotificationLoading] = useState(false);
const handleSOS = () => {
  if (!navigator.geolocation) {
    alert("Location services are not supported by this browser.");
    return;
  }

  const confirmed = window.confirm(
    "🚨 Are you sure you want to activate SOS?"
  );

  if (!confirmed) {
    return;
  }

  setSosLoading(true);

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;

        const response = await createEmergency({
  latitude,
  longitude,
  message: "SOS activated from NIDRA Dashboard."
});
const contactsResponse = await getContacts();

const contacts = contactsResponse.data.contacts || [];

console.log("Emergency contacts:", contacts);
const locationLink =
  `https://www.google.com/maps?q=${latitude},${longitude}`;

for (const contact of contacts) {
  try {
    const alertResponse = await createEmergencyAlert({
      emergency: response.data.emergency._id,
      contactName: contact.name,
      contactPhone: contact.phone,
      message:
        "🚨 SOS Emergency! Emergency assistance may be required. Please check the location immediately.",
      locationLink
    });

    console.log(
      `🚨 Emergency alert created for ${contact.name}`,
      alertResponse.data.alert
    );
  } catch (error) {
    console.error(
      `Failed to create alert for ${contact.name}:`,
      error
    );
  }
}

setEmergencies((prev) => [
  response.data.emergency,
  ...prev
]);

await createNotification({
  type: "SOS",
  title: "🚨 SOS Emergency Activated",
  message:
    "Emergency assistance may be required. Your SOS was activated from the NIDRA Dashboard.",
  latitude,
  longitude
});

alert("🚨 SOS activated successfully!");

      } catch (error) {
        console.error("SOS error:", error);

        alert(
          error.response?.data?.message ||
          "Unable to activate SOS."
        );
      } finally {
        setSosLoading(false);
      }
    },
    (error) => {
      console.error("Location error:", error);

      setSosLoading(false);

      alert(
        "Unable to get your location. Please allow location access and try again."
      );
    }
  );
};
const fetchEmergencies = async () => {
  try {
    const response = await getEmergencies();
    setEmergencies(response.data.emergencies || []);
  } catch (error) {
    console.error("Unable to load emergency history:", error);
  } finally {
    setEmergencyLoading(false);
  }
};
const fetchNotifications = async () => {
  try {
    setNotificationLoading(true);

    const response = await getNotifications();

    setNotifications(
      response.data.notifications || []
    );
  } catch (error) {
    console.error(
      "Unable to load notifications:",
      error
    );
  } finally {
    setNotificationLoading(false);
  }
};
 useEffect(() => {
    fetchEmergencies();
    fetchNotifications();
  }, []);

  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          🌙 <span>NIDRA</span>
        </div>

        <nav className="navigation">

  <button
    className="nav-item active"
    onClick={() => navigate("/dashboard")}
  >
    🏠 <span>Dashboard</span>
  </button>

  <button
    className="nav-item"
    onClick={() => navigate("/safety-map")}
  >
    🗺️ <span>Safety Map</span>
  </button>

  <button
    className="nav-item"
    onClick={() => navigate("/route-planner")}
  >
    🧭 <span>Route Planner</span>
  </button>

  <button
    className="nav-item"
    onClick={() => navigate("/journey")}
  >
    🚶 <span>Journey</span>
  </button>

  <button
    className="nav-item"
    onClick={() => navigate("/alerts")}
  >
    🚨 <span>Alerts</span>
  </button>

  <button
    className="nav-item"
    onClick={() => navigate("/report")}
  >
    📢 <span>Report</span>
  </button>

  <button
    className="nav-item"
    onClick={() => navigate("/contacts")}
  >
    👥 <span>Emergency Contacts</span>
  </button>
<button
  className="nav-item"
  onClick={() => navigate("/live-location")}
>
  📍 <span>Live Location Sharing</span>
</button>
  <button
    className="nav-item"
    onClick={() => navigate("/ai-assistant")}
  >
    🤖 <span>AI Assistant</span>
  </button>

  <button
    className="nav-item"
    onClick={() => navigate("/insights")}
  >
    📊 <span>Insights</span>
  </button>

</nav>

        {/* PROFILE */}
        <div className="profile-section">

          <button
            className="profile-button"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            👤
            <span>Profile</span>
            <span className="arrow">
              {profileOpen ? "▲" : "▼"}
            </span>
          </button>

          {profileOpen && (
            <div className="profile-menu">

              <button onClick={() => navigate("/profile")}>
  👤 My Profile
</button>

              <button onClick={() => navigate("/settings")}>
                ⚙️ Settings
              </button>

              <button onClick={handleLogout}>
                🚪 Logout
              </button>

            </div>
          )}

        </div>

      </aside>


      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">

          <div>
            <h1>Welcome back 👋</h1>
            <p>Stay aware. Stay connected. Stay safe.</p>
          </div>

          <div className="notification-wrapper">

  <button
    className="notification"
    onClick={() => {
      setNotificationOpen(!notificationOpen);

      if (!notificationOpen) {
        fetchNotifications();
      }
    }}
  >
    🔔

    {notifications.filter(
      (notification) => !notification.read
    ).length > 0 && (
      <span className="notification-badge">
        {
          notifications.filter(
            (notification) => !notification.read
          ).length
        }
      </span>
    )}
  </button>

  {notificationOpen && (
    <div className="notification-dropdown">

      <div className="notification-header">
        <h3>Notifications</h3>
      </div>

      {notificationLoading ? (
        <p className="notification-empty">
          Loading...
        </p>
      ) : notifications.length === 0 ? (
        <p className="notification-empty">
          🔔 No notifications
        </p>
      ) : (
        notifications.map((notification) => (
          <div
            className={`notification-item ${
              notification.read ? "read" : "unread"
            }`}
            key={notification._id}
          >

            <div className="notification-icon">
              {notification.type === "SOS"
                ? "🚨"
                : "🔔"}
            </div>

            <div className="notification-content">

              <h4>{notification.title}</h4>

              <p>{notification.message}</p>

              <small>
                {new Date(
                  notification.createdAt
                ).toLocaleString()}
              </small>
{notification.latitude && notification.longitude && (
  <a
    className="view-location"
    href={`https://www.google.com/maps?q=${notification.latitude},${notification.longitude}`}
    target="_blank"
    rel="noopener noreferrer"
  >
    🗺️ View Location
  </a>
)}
              {!notification.read && (
                <button
                  className="mark-read"
                  onClick={async (e) => {
                    e.stopPropagation();

                    try {
                      const response =
                        await markNotificationRead(
                          notification._id
                        );

                      setNotifications((prev) =>
                        prev.map((item) =>
                          item._id === notification._id
                            ? response.data.notification
                            : item
                        )
                      );
                    } catch (error) {
                      console.error(
                        "Unable to mark notification:",
                        error
                      );
                    }
                  }}
                >
                  Mark as read
                </button>
              )}

            </div>

          </div>
        ))
      )}

    </div>
  )}

</div>
          <button
  className="sos-button"
  onClick={handleSOS}
  disabled={sosLoading}
>
  {sosLoading ? "⏳ Activating..." : "🚨 SOS Emergency"}
</button>
        </header>


        {/* QUICK ACTIONS */}
       
<section className="quick-section">

  <h2>Quick Actions</h2>

  <div className="feature-grid">

    <div className="feature-card">
      <div className="feature-icon">🗺️</div>
      <h3>Safety Map</h3>
      <p>
        Explore safety information and incidents around you.
      </p>
      <button onClick={() => navigate("/safety-map")}>
        Open Map →
      </button>
    </div>

    <div className="feature-card">
      <div className="feature-icon">🧭</div>
      <h3>Route Planner</h3>
      <p>
        Find a safer route to your destination.
      </p>
      <button onClick={() => navigate("/route-planner")}>
        Plan Route →
      </button>
    </div>

    <div className="feature-card">
      <div className="feature-icon">🚶</div>
      <h3>Start Journey</h3>
      <p>
        Track and monitor your journey in real time.
      </p>
      <button onClick={() => navigate("/journey")}>
        Start Journey →
      </button>
    </div>

    <div className="feature-card">
      <div className="feature-icon">🚨</div>
      <h3>Alerts</h3>
      <p>
        Check important safety alerts near you.
      </p>
      <button onClick={() => navigate("/alerts")}>
        View Alerts →
      </button>
    </div>

    <div className="feature-card">
      <div className="feature-icon">📢</div>
      <h3>Report</h3>
      <p>
        Report an unsafe location or incident.
      </p>
      <button onClick={() => navigate("/report")}>
        Make Report →
      </button>
    </div>

    <div className="feature-card">
      <div className="feature-icon">👥</div>
      <h3>Emergency Contacts</h3>
      <p>
        Quickly reach your trusted emergency contacts.
      </p>
      <button onClick={() => navigate("/contacts")}>
        View Contacts →
      </button>
    </div>

  </div>
</section>
{/* AI ASSISTANT */}
<section className="ai-card">

  <div className="ai-icon">
    🤖
  </div>

  <div>
    <h2>NIDRA AI Assistant</h2>
    <p>
      Your intelligent safety companion is ready to help.
    </p>
  </div>

  <button onClick={() => navigate("/ai-assistant")}>
    Ask NIDRA →
  </button>

</section>

        {/* INSIGHTS */}
        
<section className="insights-card">

  <div>
    <h2>📊 Your Safety Insights</h2>
    <p>
      Stay informed about your journeys and safety activity.
    </p>
  </div>

  <button onClick={() => navigate("/insights")}>
    View Insights →
  </button>

</section>

{/* EMERGENCY HISTORY */}
<section className="emergency-history">

  
<div className="emergency-history-header">
  <div>
    <h2>🚨 Emergency History</h2>
    <p>View your recent SOS activity.</p>
  </div>

  <button onClick={() => navigate("/emergency-alerts")}>
    View Alert History →
  </button>
</div>


  {emergencyLoading ? (
    <div className="emergency-empty">
      ⏳ Loading emergency history...
    </div>
  ) : emergencies.length === 0 ? (
    <div className="emergency-empty">
      <div className="empty-icon">🛡️</div>
      <h3>No emergency alerts</h3>
      <p>Your SOS activity will appear here.</p>
    </div>
  ) : (
    <div className="emergency-list">

      {emergencies.map((emergency) => (
        <div className="emergency-card" key={emergency._id}>

          <div className="emergency-icon">
            🚨
          </div>

          <div className="emergency-info">

            <h3>{emergency.type}</h3>

            <p>
              📍 {emergency.latitude.toFixed(5)},{" "}
              {emergency.longitude.toFixed(5)}
            </p>

            <p>
              🕐 {new Date(emergency.createdAt).toLocaleString()}
            </p>

            <span className={`emergency-status ${emergency.status.toLowerCase()}`}>
              {emergency.status}
            </span>

          </div>

          {emergency.status === "Active" && (
            <button
              className="cancel-sos"
              onClick={async () => {
                try {
                  const response = await cancelEmergency(emergency._id);

                  setEmergencies((prev) =>
                    prev.map((item) =>
                      item._id === emergency._id
                        ? response.data.emergency
                        : item
                    )
                  );

                  alert("SOS cancelled successfully.");
                } catch (error) {
                  alert(
                    error.response?.data?.message ||
                    "Unable to cancel SOS."
                  );
                }
              }}
            >
              Cancel SOS
            </button>
          )}

        </div>
      ))}

    </div>
  )}

</section>
      </main>

    </div>
  );
}

export default Dashboard;