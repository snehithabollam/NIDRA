import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://nidra-qslm.onrender.com/api"
});

// ==================== AUTH ====================

export const registerUser = (userData) =>
  API.post("/auth/register", userData);

export const loginUser = (userData) =>
  API.post("/auth/login", userData);

// ==================== REPORTS ====================

export const createReport = (reportData) => {
  const token = localStorage.getItem("token");

  return API.post("/reports", reportData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const getReports = () => {
  const token = localStorage.getItem("token");

  return API.get("/reports", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

// ==================== EMERGENCY CONTACTS ====================

export const createContact = (contactData) => {
  const token = localStorage.getItem("token");

  return API.post("/contacts", contactData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const getContacts = () => {
  const token = localStorage.getItem("token");

  return API.get("/contacts", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const deleteContact = (id) => {
  const token = localStorage.getItem("token");

  return API.delete(`/contacts/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const updateContact = (id, contactData) => {
  const token = localStorage.getItem("token");

  return API.put(`/contacts/${id}`, contactData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

// ==================== EMERGENCIES ====================

export const createEmergency = (emergencyData) => {
  const token = localStorage.getItem("token");

  return API.post("/emergencies", emergencyData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const getEmergencies = () => {
  const token = localStorage.getItem("token");

  return API.get("/emergencies", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const cancelEmergency = (id) => {
  const token = localStorage.getItem("token");

  return API.put(
    `/emergencies/${id}/cancel`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};

// ==================== NOTIFICATIONS ====================

export const createNotification = (notificationData) => {
  const token = localStorage.getItem("token");

  return API.post("/notifications", notificationData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const getNotifications = () => {
  const token = localStorage.getItem("token");

  return API.get("/notifications", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const markNotificationRead = (id) => {
  const token = localStorage.getItem("token");

  return API.put(
    `/notifications/${id}/read`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};

// ==================== EMERGENCY ALERTS ====================

export const createEmergencyAlert = (alertData) => {
  const token = localStorage.getItem("token");

  return API.post("/emergency-alerts", alertData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const getEmergencyAlerts = () => {
  const token = localStorage.getItem("token");

  return API.get("/emergency-alerts", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const updateEmergencyAlertStatus = (id, status) => {
  const token = localStorage.getItem("token");

  return API.put(
    `/emergency-alerts/${id}/status`,
    { status },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};

// ==================== AI ASSISTANT ====================

export const askAI = (message) => {
  const token = localStorage.getItem("token");

  return API.post(
    "/ai",
    { message },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );
};

// ==================== LIVE LOCATION SHARING ====================

export const startLiveSharing = (sharingData) => {
  const token = localStorage.getItem("token");

  return API.post("/live-location/start", sharingData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const updateLiveLocation = (id, locationData) => {
  const token = localStorage.getItem("token");

  return API.put(`/live-location/${id}/location`, locationData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const getSharedLiveLocation = (id) => {
  const token = localStorage.getItem("token");

  return API.get(`/live-location/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const stopLiveSharing = (id) => {
  const token = localStorage.getItem("token");

  return API.put(`/live-location/${id}/stop`, {}, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};
// ==================== USER PROFILE ====================

export const getUserProfile = () => {
  const token = localStorage.getItem("token");

  return API.get("/profile", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const updateUserProfile = (profileData) => {
  const token = localStorage.getItem("token");

  return API.put("/profile", profileData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};
export default API;