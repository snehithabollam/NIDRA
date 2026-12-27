
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Settings.css";

function Settings() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(() => {
  const savedSettings = localStorage.getItem("nidraSettings");

  return savedSettings
    ? JSON.parse(savedSettings)
    : {
        notifications: true,
        emergencyAlerts: true,
        locationSharing: false,
        sound: true
      };
});

  const handleToggle = (key) => {
  setSettings((prev) => {
    const updatedSettings = {
      ...prev,
      [key]: !prev[key]
    };

    localStorage.setItem(
      "nidraSettings",
      JSON.stringify(updatedSettings)
    );

    return updatedSettings;
  });
};

  return (
    <div className="settings-container">
      <header className="settings-header">
        <div>
          <h1>⚙️ Settings</h1>
          <p>Manage your NIDRA preferences and privacy.</p>
        </div>

        <button onClick={() => navigate("/dashboard")}>
          ← Back to Dashboard
        </button>
      </header>

      <section className="settings-card">
        <h2>🔔 Notifications</h2>

        <div className="setting-row">
          <div>
            <h3>Push Notifications</h3>
            <p>Enable app notification preferences.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.notifications}
            onChange={() => handleToggle("notifications")}
          />
        </div>

        <div className="setting-row">
          <div>
            <h3>Emergency Alerts</h3>
            <p>Enable emergency alert preferences.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.emergencyAlerts}
            onChange={() => handleToggle("emergencyAlerts")}
          />
        </div>
      </section>

      <section className="settings-card">
        <h2>🔒 Privacy & Location</h2>

        <div className="setting-row">
          <div>
            <h3>Live Location Sharing</h3>
            <p>Allow yourself to start location sharing when needed.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.locationSharing}
            onChange={() => handleToggle("locationSharing")}
          />
        </div>
      </section>

      <section className="settings-card">
        <h2>🔊 App Preferences</h2>

        <div className="setting-row">
          <div>
            <h3>Sound Preferences</h3>
            <p>Enable sound preference inside the app.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={() => handleToggle("sound")}
          />
        </div>
      </section>

      <footer className="settings-footer">
        NIDRA · Your safety, your control.
      </footer>
    </div>
  );
}

export default Settings;
