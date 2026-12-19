# Hand Control Gesture — Real-Time Hand-Tracking 3D Particle Experience

Turn your webcam into a controller. **Hand Control Gesture** is a browser-based experiment that uses [MediaPipe Hands](https://developers.google.com/mediapipe) to track your hand in real time and [Three.js](https://threejs.org/) to render an interactive 3D particle universe that responds to every movement you make — no gloves, no special hardware, just a camera and a browser.

## Highlights

- **Real-time hand tracking** — MediaPipe Hands detects 21 hand landmarks per frame from your webcam feed
- **3D particle scene** — Three.js renders a particle system that reacts to your hand position and movement
- **100% client-side** — all tracking and rendering happen in your browser; no server, no data leaves your machine
- **Zero install** — static HTML/JS project, no build step required

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/red1-for-hek/hand-control-guesture.git
cd hand-control-guesture

# 2. Serve it locally (a local server is required for webcam access)
npx serve .
# or
python -m http.server 8000

# 3. Open in your browser
# http://localhost:3000 (npx serve) or http://localhost:8000 (python)
```

> **Why a local server?** Browsers only expose the camera (`getUserMedia`) on secure origins — `localhost` or HTTPS. Opening the file directly via `file://` will block camera access.

## How It Works

1. **Capture** — the webcam stream is requested through the browser Camera API
2. **Track** — MediaPipe Hands processes each frame and returns 21 3D hand landmarks
3. **Map** — landmark coordinates are normalized and mapped into the 3D scene
4. **Render** — Three.js updates the particle system based on your hand's position and movement

## Requirements

- A modern browser (Chrome, Edge, or Firefox recommended)
- A webcam
- An internet connection on first load (MediaPipe model files are fetched from a CDN)

## Roadmap

- [ ] Gesture presets (pinch, open palm, fist) with distinct scene effects
- [ ] Two-hand interaction mode
- [ ] Mobile camera support
- [ ] Performance tuning for lower-end devices
- [ ] Record and share sessions

## Credits

- [MediaPipe Hands](https://developers.google.com/mediapipe) by Google
- [Three.js](https://threejs.org/)

## Status

This is an early-stage experiment by [red1-for-hek](https://github.com/red1-for-hek). Bugs and rough edges are expected — improvements are on the way.

## Suggested Topics

`hand-tracking` `mediapipe` `threejs` `webgl` `computer-vision` `particles` `javascript` `gesture-recognition` `webcam` `creative-coding`
