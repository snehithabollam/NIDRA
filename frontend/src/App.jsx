import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

import SafetyMap from "./pages/SafetyMap";
import RoutePlanner from "./pages/RoutePlanner";
import Journey from "./pages/Journey";
import Alerts from "./pages/Alerts";
import Report from "./pages/Report";
import EmergencyContacts from "./pages/EmergencyContacts";
import AIAssistant from "./pages/AIAssistant";
import Insights from "./pages/Insights";
import Profile from "./pages/Profile";
import EmergencyAlerts from "./pages/EmergencyAlerts";
import LiveLocation from "./pages/LiveLocation";
import LiveLocationViewer from "./pages/LiveLocationViewer";
import Settings from "./pages/Settings";
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Main Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* NIDRA Features */}
        <Route path="/safety-map" element={<SafetyMap />} />
        <Route path="/route-planner" element={<RoutePlanner />} />
        <Route path="/journey" element={<Journey />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/report" element={<Report />} />
        <Route path="/contacts" element={<EmergencyContacts />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/profile" element={<Profile />} />
        <Route
  path="/emergency-alerts"
  element={<EmergencyAlerts />}
/>
<Route
  path="/live-location"
  element={<LiveLocation />}
/>
<Route
  path="/live-location-viewer"
  element={<LiveLocationViewer />}
/>
<Route path="/settings" element={<Settings />} />

        {/* Home */}
        <Route
          path="/"
          element={
            <div>
              <h1>🌙 Welcome to NIDRA</h1>
              <a href="/login">Login</a>
              <br />
              <a href="/register">Register</a>
            </div>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;