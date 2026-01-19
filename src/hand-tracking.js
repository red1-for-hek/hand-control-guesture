import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export class HandTracker {
    constructor(videoElement, onResultsCallback) {
        this.videoElement = videoElement;
        this.onResultsCallback = onResultsCallback;
        this.hands = null;
        this.camera = null;

        this.init();
    }

    init() {
        this.hands = new Hands({
            locateFile: (file) => {
                // Use CDN or local node_modules path if configured in Vite (copy plugin usually needed for WASM)
                // For simplicity in Vite dev, CDN is safest for WASM loading issues unless configured.
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });

        this.hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.hands.onResults(this.onResults.bind(this));

        this.camera = new Camera(this.videoElement, {
            onFrame: async () => {
                await this.hands.send({ image: this.videoElement });
            },
            width: 640,
            height: 480
        });

        this.camera.start();
    }

    onResults(results) {
        if (this.onResultsCallback) {
            this.onResultsCallback(results);
        }
    }
}
