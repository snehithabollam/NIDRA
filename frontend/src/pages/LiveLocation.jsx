import { startLiveSharing } from "../services/api";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./LiveLocation.css";
function LiveLocation() {
  const navigate = useNavigate();
  const [viewerEmails, setViewerEmails] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [isTracking, setIsTracking] = useState(false);
const [locationStatus, setLocationStatus] = useState("");
const watchIdRef = useRef(null);
const sessionIdRef = useRef("");

const startGPSTracking = (id) => {
  if (!navigator.geolocation) {
    setLocationStatus("Geolocation is not supported by this browser.");
    return;
  }

  setLocationStatus("Requesting GPS permission...");

  const watchId = navigator.geolocation.watchPosition(
    async (position) => {
      const locationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      };

      try {
        const { updateLiveLocation } = await import("../services/api");

        await updateLiveLocation(id, locationData);

        setIsTracking(true);
        setLocationStatus("Your live location is being shared.");
      } catch (error) {
        setLocationStatus(
          error.response?.data?.message ||
          "Unable to update your live location."
        );
      }
    },
    (error) => {
      setLocationStatus(
        "GPS error: " + error.message
      );
    },
    {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 15000
    }
  );

  watchIdRef.current = watchId;
};
const stopGPSTracking = async () => {
  // Stop browser GPS tracking
  if (watchIdRef.current !== null) {
    navigator.geolocation.clearWatch(watchIdRef.current);
    watchIdRef.current = null;
  }

  try {
    const id = sessionIdRef.current;

    if (id) {
      const { stopLiveSharing } = await import("../services/api");
      await stopLiveSharing(id);
    }

    sessionIdRef.current = "";
    setIsTracking(false);
    setLocationStatus("Location sharing has been stopped.");
    setMessage("Your live location is no longer being shared.");
  } catch (error) {
    setLocationStatus(
      error.response?.data?.message ||
      "Unable to stop sharing on the server."
    );
  }
};
  const handleStartSharing = async () => {
    setMessage("");
    setSessionId("");

    const emails = viewerEmails
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean);

    if (emails.length === 0) {
      setMessage("Please enter at least one viewer email.");
      return;
    }

    try {
      setLoading(true);

      const response = await startLiveSharing({
        viewerEmails: emails,
        durationMinutes
      });

      const session = response.data.session;

if (!session?._id) {
  throw new Error("Sharing session ID was not returned.");
}

setSessionId(session._id);
sessionIdRef.current = session._id;

setMessage("Sharing session created. Starting GPS tracking...");

startGPSTracking(session._id);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Could not create the sharing session."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="live-location-header">
  <div>
    <h1>📍 Live Location Sharing</h1>
    <p>
      Share your live location securely with
      people you trust.
    </p>
  </div>

  <button
    className="dashboard-button"
    onClick={() => navigate("/dashboard")}
  >
    🏠 Dashboard
  </button>
</div>

      <div>
        <label>Trusted viewers' email addresses</label>
        <textarea
          value={viewerEmails}
          onChange={(e) => setViewerEmails(e.target.value)}
          placeholder="Enter registered email addresses, separated by commas"
          rows={4}
        />

        <label>Sharing duration</label>
        <select
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(Number(e.target.value))}
        >
          <option value={5}>5 minutes</option>
          <option value={15}>15 minutes</option>
          <option value={30}>30 minutes</option>
          <option value={60}>1 hour</option>
          <option value={180}>3 hours</option>
          <option value={360}>6 hours</option>
          <option value={720}>12 hours</option>
          <option value={1440}>24 hours</option>
        </select>

        <button onClick={handleStartSharing} disabled={loading}>
          {loading ? "Creating session..." : "Create Sharing Session"}
        </button>

        {message && <p>{message}</p>}
        {locationStatus && (
  <p>
    📍 GPS Status: {locationStatus}
  </p>
)}

{isTracking && (
  <p>
    🟢 Live location tracking is active.
  </p>
)}
{sessionId && (
  <button
    onClick={stopGPSTracking}
    disabled={!sessionIdRef.current}
  >
    🛑 Stop Sharing
  </button>
)}
        {sessionId && (
          <p>
            Sharing Session ID: <strong>{sessionId}</strong>
          </p>
        )}
      </div>
    </div>
  );
}

export default LiveLocation;
