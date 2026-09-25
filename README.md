# 🛡️ NIDRA — Personal Safety & Smart Route Planning

NIDRA is a full-stack personal safety web application designed to help users
plan journeys, report unsafe situations, manage emergency contacts, trigger
SOS alerts, and view safety insights from reported incidents.

The application combines GPS, interactive maps, route planning, safety
reports, emergency management, and an AI-assisted safety interface in one
platform.

---

## 🚀 Features

### 🆘 Emergency SOS

- Trigger an emergency SOS from the dashboard
- Capture the user's current GPS coordinates
- Store emergency events securely
- Track emergency status
- Maintain emergency history

### 🧭 Smart Route Planner

- Detect the user's current location using browser GPS
- Search for a destination
- Convert destinations into coordinates using geocoding
- Generate a road route using OSRM
- Display the route using Leaflet
- Show distance and estimated travel time
- Calculate a dynamic safety score using nearby NIDRA safety reports

### 🗺️ Safety Map

- Interactive OpenStreetMap-based map
- Visualize safety-related information
- Display reported incidents and locations

### 🚨 Safety Reports

Users can report incidents with:

- Incident type
- Location
- GPS latitude and longitude
- Description
- Severity
- Report status

### 👥 Emergency Contacts

- Add emergency contacts
- View saved contacts
- Update contact information
- Delete contacts

### 🔔 Emergency Alerts

- Create emergency alert records
- Associate alerts with emergency events
- Store emergency contact information
- Generate location links
- Track alert status

> Current implementation prepares and stores alert records. It does not
> directly send SMS, WhatsApp messages, or phone calls.

### 🤖 AI Safety Assistant

- Provides safety-oriented responses
- Helps users with basic safety guidance
- Integrated into the NIDRA application

> The current AI Assistant uses application-side rule-based responses and is
> not a connection to a large language model API.

### 📊 Safety Insights

- Analyze submitted safety reports
- Display safety-related statistics
- Provide an overview of reported incidents

### 🔐 Authentication

- User registration
- User login
- JWT-based authentication
- Protected API routes
- Password hashing using bcrypt

---

## 🧠 Dynamic Route Safety Score

NIDRA calculates a route safety score using safety reports that contain
GPS coordinates.

The current scoring approach starts a route at:

**100 / 100**

Reports located close to the calculated route reduce the score according to
their severity:

| Report Severity | Score Reduction |
|-----------------|-----------------|
| High            | -20             |
| Medium          | -10             |
| Low             | -5              |

Reports are considered relevant when they are within approximately **500
meters** of the route.

The resulting score is displayed as:

- **80–100:** Low Risk
- **50–79:** Medium Risk
- **0–49:** High Risk

This is a project-defined safety heuristic based on NIDRA's submitted
reports. It should not be interpreted as a real-world crime prediction or
guarantee of personal safety.

---

## 🏗️ System Architecture

```text
                    ┌──────────────────────┐
                    │      NIDRA User      │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │ React + Vite         │
                    │ Frontend             │
                    └──────────┬───────────┘
                               │
                         REST API / Axios
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Node.js + Express    │
                    │ Backend              │
                    └──────────┬───────────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
                    ▼                     ▼
             ┌──────────────┐      ┌──────────────┐
             │ MongoDB      │      │ JWT +        │
             │ Atlas        │      │ bcrypt       │
             └──────────────┘      └──────────────┘

External services:

React Frontend
      │
      ├── OpenStreetMap
      ├── Nominatim
      └── OSRM