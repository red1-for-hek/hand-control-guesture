import * as THREE from 'three';
import { ParticleSystem } from './particles';
import { HandTracker } from './hand-tracking';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.querySelector('#app').appendChild(renderer.domElement);

camera.position.z = 400; // Moved back even further to prevent cutting

// Particles
const particleSystem = new ParticleSystem(scene);
// Initial State
particleSystem.morphToText("Wave Hand!");

// Hand Tracking State
let globalHandPos = null;
const videoElement = document.getElementById('video-input');
const loadingElement = document.getElementById('loading');

let currentGesture = 'NONE';
let lastGestureTime = 0;
const GESTURE_COOLDOWN = 1000; // ms

const Vector = THREE.Vector3; // Reuse Three.js vector for math

function detectGesture(landmarks) {
    if (!landmarks) return 'NONE';

    // Helper: Get vector between two landmarks
    const getVec = (i1, i2) => {
        return {
            x: landmarks[i2].x - landmarks[i1].x,
            y: landmarks[i2].y - landmarks[i1].y,
            z: landmarks[i2].z - landmarks[i1].z
        };
    };

    // Helper: Is finger extended? (Dot product of proximal-distal segments)
    // Actually simpler: 
    // Finger is curled if tip is closer to wrist (0) than PIP is.
    // distance(Tip, Wrist) < distance(PIP, Wrist) -> Curled

    // Landmark indices:
    // Thumb: 1, 2, 3, 4
    // Index: 5, 6, 7, 8
    // Middle: 9, 10, 11, 12
    // Ring: 13, 14, 15, 16
    // Pinky: 17, 18, 19, 20
    // Wrist: 0

    const distSq = (p1, p2) => {
        const dx = p1.x - p2.x; // Access raw object props
        const dy = p1.y - p2.y;
        const dz = p1.z - p2.z;
        return dx * dx + dy * dy + dz * dz;
    }

    const isExtended = (tipIdx, pipIdx) => {
        // Compare distance to wrist (0)
        // If Tip is further from wrist than PIP -> Extended
        // This fails if hand is facing camera (z-depth tricky), but usually works for rotation.
        return distSq(landmarks[tipIdx], landmarks[0]) > distSq(landmarks[pipIdx], landmarks[0]);
    }

    const thumbExtended = isExtended(4, 2); // Check vs MCP
    const indexExtended = isExtended(8, 6); // Check vs PIP
    const middleExtended = isExtended(12, 10);
    const ringExtended = isExtended(16, 14);
    const pinkyExtended = isExtended(20, 18);

    let count = 0;
    if (thumbExtended) count++;
    if (indexExtended) count++;
    if (middleExtended) count++;
    if (ringExtended) count++;
    if (pinkyExtended) count++;

    // Robust Logic
    if (count === 5) return 'FIVE';

    if (count === 0) return 'ZERO';

    // Thumbs Up removed as per request.
    // Also catch "almost fist" where thumb might be out slightly
    // If count=1 but it's thumb, treat as ZERO/Heart for robustness? 
    // Or just ignore. Previous logic was:
    if (count === 1 && thumbExtended) return 'ZERO';
    // If count=1 but it's thumb, we just mapped it to THUMBS_UP.
    // What about Heart/Fist with loose thumb? 
    // User asked for specific "Like" gesture.
    // Let's assume strict heart needs 0 fingers. Loose thumb = Like.

    if (count === 3) {
        return 'THREE';
    }

    if (middleExtended && !indexExtended && !ringExtended) return 'MIDDLE';

    if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) return 'TWO';

    return 'UNKNOWN';
}

// Global state for hand movement
let lastHandPos = null;
let handVelocity = { x: 0, y: 0 };

const tracker = new HandTracker(videoElement, (results) => {
    loadingElement.style.display = 'none';

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];

        // Calculate velocity for 3D rotation
        // Wrist (0) + Middle MCP (9) average
        const cx = (landmarks[0].x + landmarks[9].x) / 2;
        const cy = (landmarks[0].y + landmarks[9].y) / 2;

        if (lastHandPos) {
            // Sensitivity
            handVelocity = {
                x: (cx - lastHandPos.x) * 10,
                y: (cy - lastHandPos.y) * 10
            };
        }
        lastHandPos = { x: cx, y: cy };

        // Gesture Logic
        const gesture = detectGesture(landmarks);
        const now = Date.now();

        // Very fast cooldown for responsiveness
        if (gesture !== 'UNKNOWN' && gesture !== currentGesture) {
            if (now - lastGestureTime > 200 || currentGesture === 'NONE') {
                currentGesture = gesture;
                lastGestureTime = now;
                console.log("Change to:", gesture);

                switch (gesture) {
                    case 'FIVE':
                        particleSystem.morphToText("REDOYANUL");
                        break;
                    case 'THREE':
                        particleSystem.morphToText("Hello, I AM");
                        break;
                    case 'ZERO':
                        particleSystem.morphToHeart();
                        break;
                    case 'TWO':
                        particleSystem.morphToText("How are you?");
                        break;
                    case 'MIDDLE':
                        particleSystem.morphToText("Fuck You");
                        break;
                    case 'MIDDLE':
                        particleSystem.morphToText("Fuck You");
                        break;
                }
            }
        }

        // Interaction disabled for drift stability, but we pass velocity now
        globalHandPos = null;

    } else {
        globalHandPos = null;
        lastHandPos = null;
        handVelocity = { x: 0, y: 0 }; // Stop rotation if no hand
    }
});

function animate() {
    requestAnimationFrame(animate);

    // Physics Update
    particleSystem.update(0.016, globalHandPos);

    renderer.render(scene, camera);
}

animate();

// Handle Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    particleSystem.canvasWidth = window.innerWidth;
    particleSystem.canvasHeight = window.innerHeight;
});
