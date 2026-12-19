# Hand Gesture Particles — Control a 3D Particle Universe With Your Hand

**hand-control-guesture** is a real-time, browser-based computer-vision experiment: it tracks your hand with [MediaPipe Hands](https://developers.google.com/mediapipe) and drives an interactive 3D particle field rendered with [Three.js](https://threejs.org/). Everything runs 100% client-side — no backend, no special hardware. Just a webcam, Node.js and a browser.

![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-00A4E4?style=flat-square&logo=google&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.182-000000?style=flat-square&logo=threedotjs&logoColor=white)

If you are looking for a minimal, readable example of **hand tracking in JavaScript**, **MediaPipe Hands + Three.js integration**, or **gesture control in the browser**, this repo is a compact starting point.

## Features

- **Real-time hand tracking** — 21 hand landmarks detected on-device with MediaPipe Hands
- **3D particle field** — GPU-accelerated particles rendered with Three.js / WebGL
- **Gesture-driven interaction** — move your hand in front of the camera to attract, push and swirl particles
- **Fully client-side** — video frames never leave your browser; nothing is uploaded to any server
- **Camera-ready UI** — live video preview, loading state while the camera initializes

## How It Works

1. The webcam feed is captured in the browser (`getUserMedia`, via `@mediapipe/camera_utils`).
2. MediaPipe Hands processes each frame and returns 21 3D hand landmarks.
3. The landmark coordinates are mapped into the Three.js scene.
4. The particle system reacts to your hand position in real time.

No frames or tracking data ever leave the machine — all inference happens on-device.

## Quickstart

This is a **Vite project**, so it runs with the standard Node.js workflow:

```bash
git clone https://github.com/red1-for-hek/hand-control-guesture.git
cd hand-control-guesture

npm install
npm run dev
```

Vite prints a local URL (by default `http://localhost:5173`) — open it in Chrome and **allow camera access** when prompted.

Production build:

```bash
npm run build     # outputs to dist/
npm run preview   # serve the production build locally
```

> Note: `getUserMedia` (camera access) requires a secure context — `localhost` or HTTPS.

## Project Structure

```
hand-control-guesture/
├── index.html          # entry — video input, canvas host, loading state
├── src/                # main.js — MediaPipe + Three.js logic
├── public/             # static assets served as-is
├── style.css           # page styling
└── package.json        # Vite + @mediapipe/hands + three dependencies
```

## Requirements

- Node.js (for the Vite dev server and build)
- A modern browser (Chrome, Edge, or Firefox recommended) with WebGL
- A webcam
- An internet connection on first run (MediaPipe model files are fetched from a CDN)

## Roadmap

- [ ] Gesture classification (pinch / fist / open palm as distinct actions)
- [ ] Two-hand interaction
- [ ] On-screen controls for particle count and FPS
- [ ] Mobile-friendly fallback UI

## Credits

- [MediaPipe Hands](https://developers.google.com/mediapipe) by Google
- [Three.js](https://threejs.org/)

## Status

This is an **experimental learning project** combining computer vision and WebGL — it is a demo, not a production library. Expect rough edges. Bug reports and PRs are welcome.

## Suggested Topics

`hand-tracking` · `mediapipe` · `threejs` · `computer-vision` · `gesture-recognition` · `webgl` · `webcam` · `particles` · `javascript` · `creative-coding`
