# G-SAFE AI — Real-Time G-LOC Blackout Risk Prediction System

![G-SAFE AI](https://img.shields.io/badge/G--SAFE-AI-00d4ff?style=for-the-badge)
![Google Cloud](https://img.shields.io/badge/Google%20Cloud-Ready-4285F4?style=for-the-badge)
![Hackathon](https://img.shields.io/badge/Hackathon-MVP-00ff88?style=for-the-badge)

## 🎯 Overview

**G-SAFE AI** is a real-time G-induced Loss of Consciousness (G-LOC) prediction and prevention system. It monitors physiological and motion sensors to predict blackout risk in high-G environments (fighter pilots, astronauts, aerobatic performers) and provides immediate countermeasure guidance.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          G-SAFE AI Architecture                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐        │
│  │   Sensors    │────▶│   Firebase   │────▶│  Cloud Func  │        │
│  │ Accel/Gyro/  │     │   Realtime   │     │   Trigger    │        │
│  │  HR / SpO2   │     │   Database   │     │              │        │
│  └──────────────┘     └──────────────┘     └──────┬───────┘        │
│                                                    │                 │
│                                                    ▼                 │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐        │
│  │  Dashboard   │◀────│   Firebase   │◀────│  Vertex AI   │        │
│  │   (React)    │     │   Hosting    │     │   Endpoint   │        │
│  └──────────────┘     └──────────────┘     └──────────────┘        │
│         │                                          │                 │
│         │              ┌──────────────┐            │                 │
│         └─────────────▶│   BigQuery   │◀───────────┘                │
│                        │  Historical  │                              │
│                        └──────────────┘                              │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## ✨ Features

### Real-Time Monitoring
- **6-axis motion tracking** (3-axis accelerometer + 3-axis gyroscope)
- **Vital signs** (Heart rate, SpO2)
- **500ms sampling rate** for responsive predictions

### ML-Powered Risk Assessment
- **4-class classification**: Safe → Mild → Moderate → Critical
- **Confidence scoring** for each prediction
- **Explainable AI** showing feature contributions

### Alert System
- **Visual alerts** with severity-based styling
- **Haptic feedback** (device vibration)
- **Countermeasure guidance** (AGSM instructions)

### Dashboard
- Live sensor charts
- Risk timeline visualization
- Feature importance display
- Simulation controls for demo

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Google Cloud account (for production)
- Firebase project (for production)

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app runs at `http://localhost:5173` with simulated sensor data.

## 📊 Sensor Data Schema

```typescript
interface SensorData {
  timestamp: number;      // Unix timestamp
  accel_x: number;        // m/s² (lateral)
  accel_y: number;        // m/s² (longitudinal)
  accel_z: number;        // m/s² (vertical/G-force)
  gyro_x: number;         // °/s (pitch)
  gyro_y: number;         // °/s (roll)
  gyro_z: number;         // °/s (yaw)
  heart_rate: number;     // BPM
  spo2: number;           // % oxygen saturation
}
```

## 🧠 ML Model

### Input Features (8)
| Feature | Description | Unit | Risk Factor |
|---------|-------------|------|-------------|
| accel_x | Lateral acceleration | m/s² | Medium |
| accel_y | Longitudinal acceleration | m/s² | Medium |
| accel_z | Vertical acceleration (G-force) | m/s² | **High** |
| gyro_x | Pitch rate | °/s | Medium |
| gyro_y | Roll rate | °/s | Low |
| gyro_z | Yaw rate | °/s | Low |
| heart_rate | Heart rate | BPM | **High** |
| spo2 | Blood oxygen | % | **Critical** |

### Output Classes
| Class | Label | Description | Action |
|-------|-------|-------------|--------|
| 0 | Safe | Normal conditions | Monitor |
| 1 | Mild | Elevated stress | Steady breathing |
| 2 | Moderate | High G exposure | Initiate AGSM |
| 3 | Critical | Imminent blackout | Emergency maneuver |

## 🔧 Production Deployment

### 1. Firebase Setup

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and init
firebase login
firebase init

# Deploy hosting + functions
firebase deploy
```

### 2. Vertex AI Model

```bash
# Create dataset in BigQuery
bq mk --dataset g_safe_training

# Train AutoML model
gcloud ai custom-jobs create \
  --region=us-central1 \
  --display-name=g-safe-classifier \
  --config=training-config.yaml

# Deploy endpoint
gcloud ai endpoints deploy-model ENDPOINT_ID \
  --model=MODEL_ID \
  --region=us-central1
```

### 3. Cloud Function

```javascript
// functions/index.js
exports.predictRisk = functions.database
  .ref('/sensors/{userId}/current')
  .onWrite(async (change, context) => {
    const sensorData = change.after.val();
    
    // Call Vertex AI
    const prediction = await vertexAI.predict({
      endpoint: ENDPOINT_ID,
      instances: [sensorData]
    });
    
    // Store result
    await admin.database()
      .ref(`/predictions/${context.params.userId}`)
      .set(prediction);
      
    // Trigger alert if needed
    if (prediction.risk_class >= 2) {
      await sendAlert(context.params.userId, prediction);
    }
  });
```

## 📱 Browser Sensor API

For real device sensors (when available):

```javascript
// Accelerometer
const accel = new Accelerometer({ frequency: 2 });
accel.addEventListener('reading', () => {
  sendToFirebase({ accel_x: accel.x, accel_y: accel.y, accel_z: accel.z });
});
accel.start();

// Gyroscope
const gyro = new Gyroscope({ frequency: 2 });
gyro.addEventListener('reading', () => {
  sendToFirebase({ gyro_x: gyro.x, gyro_y: gyro.y, gyro_z: gyro.z });
});
gyro.start();
```

## 🎤 Demo Script

### Opening (30 sec)
> "G-LOC—G-induced Loss of Consciousness—kills pilots. At 9G, you have 5 seconds before blackout. G-SAFE AI predicts this before it happens."

### Live Demo (2 min)
1. Show dashboard in "Cruise" mode (safe)
2. Switch to "High-G" scenario
3. Watch risk gauge climb
4. Trigger "Emergency" scenario
5. Show alert with countermeasures
6. Point out XAI panel explaining why

### Architecture (1 min)
> "Device sensors stream to Firebase at 2Hz. Cloud Functions trigger Vertex AI for inference. Predictions return in under 100ms. All Google Cloud, all real-time."

### Close (30 sec)
> "G-SAFE AI: Keeping pilots conscious when physics wants them unconscious."

## 📁 Project Structure

```
g-safe-ai/
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx        # Main dashboard
│   │   └── dashboard/
│   │       ├── Header.tsx       # App header
│   │       ├── StatusBar.tsx    # Connection status
│   │       ├── RiskGauge.tsx    # Main risk indicator
│   │       ├── SensorCard.tsx   # Individual sensor display
│   │       ├── SensorChart.tsx  # Real-time charts
│   │       ├── RiskTimeline.tsx # Risk history
│   │       ├── FeatureImportance.tsx  # XAI panel
│   │       ├── ControlPanel.tsx # Simulation controls
│   │       └── AlertModal.tsx   # Emergency alerts
│   ├── hooks/
│   │   └── useSensorSimulation.ts  # Sensor simulation logic
│   ├── types/
│   │   └── sensor.ts            # TypeScript definitions
│   └── pages/
│       └── Index.tsx            # Main page
├── README.md                    # This file
└── ARCHITECTURE.md              # Detailed architecture
```

## 🏆 Hackathon Highlights

- ✅ **100% Google Cloud** stack ready
- ✅ **Real-time** streaming at 500ms intervals
- ✅ **Explainable AI** for trust and debugging
- ✅ **Mobile-ready** responsive design
- ✅ **Haptic alerts** for immediate attention
- ✅ **Demo-optimized** with auto-cycling scenarios

## 🛠️ Technologies

- **Frontend**: React, TypeScript, Tailwind CSS, Recharts
- **Backend** (Production): Firebase Realtime DB, Cloud Functions
- **ML**: Vertex AI AutoML / TensorFlow
- **Analytics**: BigQuery
- **Hosting**: Firebase Hosting

## 📄 License

MIT License - Built for Google Cloud Hackathon

---

**G-SAFE AI** — *Predicting blackout before it happens.*
