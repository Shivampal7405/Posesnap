# 📸 PoseSnap

PoseSnap is a state-of-the-art, AI-powered smart camera overlay application that elevates mobile photography composition through real-time body-pose guidance. Inspired by and expanding upon the advanced AI Pose features in the Huawei Pura 90 series, PoseSnap combines high-fidelity, on-device keypoint estimation with deep, cloud-based multimodal scene analysis to suggest and render the perfect pose guides.

---

## ⚡ Key Highlights: PoseSnap vs. Huawei AI Pose

| Feature | Huawei AI Pose (Pura 90) | PoseSnap |
| :--- | :--- | :--- |
| **Body Keypoints** | 17 joint tracks | **33 joint tracks** (via MediaPipe BlazePose) |
| **Processing Pipeline** | On-device lightweight NPU | **Two-stage hybrid pipeline** (On-device + Gemini Cloud) |
| **Scene Understanding** | Static on-device classifier | **Dynamic scene understanding** (Gemini Vision Multimodal reasoning) |
| **Pose Suggestions** | Static pose database | **Dynamic pose generation** from geometric primitives |
| **Variety Enforcement** | Flags pose repetition | **Aesthetics-aware pose history filtering** |
| **UI Control & Cycling** | 3 pose variations (cycling) | **Interactive Skia overlay carousel** (3 dynamic poses) |
| **Joint Certainty** | Basic heatmap opacity | **Real-time joint-confidence opacity rendering** |
| **Camera Alignment** | Front + Rear support | **Automatic front-facing mirroring** & Rear support |
| **Aesthetic Cues** | Standard overlay | **10 custom Vibe presets, outfit suggestions, lens recommendations** |

---

## 🏗️ Architecture Overview

PoseSnap follows a modern, decoupled hybrid architecture.

```mermaid
graph TD
    subgraph Mobile Client [Mobile - Expo & React Native]
        Camera[Expo/Vision Camera] --> Frame[Video Frames]
        Frame --> Detector[Two-Stage BlazePose Detector]
        Detector --> Canvas[Shopify Skia Overlay]
        UI[Gesture & Pose Variation Selector] --> Canvas
    end
    
    subgraph Cloud Backend [Backend - FastAPI & Python]
        API[FastAPI Gateway] --> Core[Core Engine]
        Core --> Redis[(Redis Cache)]
        Core --> Gemini[Gemini 1.5 Pro / Flash API]
    end
    
    Camera -.->|Capture Background Image| API
    Gemini -.->|Generate Context-Aware Poses| API
    API -.->|Dynamic Pose Primitives| UI
```

---

## 📂 Project Structure

```
Posesnap/
├── backend/                  # FastAPI Python Application
│   ├── app/
│   │   ├── api/routes/       # Endpoints (scene, poses, outfit, users, etc.)
│   │   ├── core/             # Configuration & Redis setup
│   │   ├── db/               # Database migrations & schemas
│   │   ├── services/         # Gemini Vision integration
│   │   └── main.py           # API Entry Point
│   ├── Dockerfile
│   ├── requirements.txt      # Backend Python dependencies
│   └── pytest.ini
├── mobile/                   # React Native (Expo) Application
│   ├── app/                  # Expo router screens (camera views, onboarding, etc.)
│   ├── components/camera/    # Skia canvas, PoseInstruction, PoseVariationSelector
│   ├── lib/                  # MediaPipe, Pose calculation, constant utilities
│   ├── services/             # API communication layer
│   ├── package.json          # React Native dependencies
│   └── tsconfig.json         # TypeScript configuration
└── README.md                 # Main Documentation
```

---

## ⚙️ Getting Started

### 🔌 Backend Setup (FastAPI)

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment variables**:
   Create a `.env` file in the `backend/` directory with:
   ```env
   APP_ENV=development
   APP_DEBUG=true
   GEMINI_API_KEY=your_gemini_api_key_here
   REDIS_URL=redis://localhost:6379/0
   ```

5. **Run the FastAPI server**:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The API docs will be available at [http://localhost:8000/docs](http://localhost:8000/docs).

---

### 📱 Mobile Setup (Expo / React Native)

1. **Navigate to the mobile directory**:
   ```bash
   cd mobile
   ```

2. **Install node packages**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the `mobile/` directory:
   ```env
   EXPO_PUBLIC_API_URL=http://your-backend-ip:8000
   ```

4. **Run the development client**:
   - For Android:
     ```bash
     npm run android
     ```
   - For iOS:
     ```bash
     npm run ios
     ```
   - For general Expo dev server:
     ```bash
     npm run start
     ```

---

## 🚀 Key Implementation Features

### 1. Two-Stage Detection Pipeline
Saves computing resources by using a person detection check before activating high-fidelity 33-joint BlazePose landmarker tracking.

### 2. Confidence-Based Joint Dimming
Lines are drawn dynamically using Shopify Skia, matching Huawei's confidence visualization:
```typescript
// Calculates dimming for low-confidence joints
const segmentConfidence = Math.min(start.visibility, end.visibility);
const opacity = 0.3 + segmentConfidence * 0.7; // Min 30%, Max 100%
```

### 3. Scene-Aware Pose Selection
Leverages Gemini Vision's reasoning API to read composition elements (e.g., rule-of-thirds, symmetry, dominant colors, weather mood) and dynamically generates poses suited for the setting rather than querying a static library.

### 4. Pose Repetition Prevention
A state-managed detector caches matched poses and filters out recommendations that are geometrically similar (similarity > 85%) within a rolling 5-minute window.

---

## 📄 License
This project is licensed under the MIT License - see the `LICENSE` file for details.
