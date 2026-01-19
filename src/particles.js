import * as THREE from 'three';
import { vertexShader, fragmentShader } from './shaders';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = null;
        this.geometry = null;
        this.material = null;
        this.count = 40000; // 40k particles
        this.canvasWidth = window.innerWidth;
        this.canvasHeight = window.innerHeight;

        // Physics arrays
        this.positions = new Float32Array(this.count * 3);
        this.targets = new Float32Array(this.count * 3);
        this.velocities = new Float32Array(this.count * 3);
        // Attributes
        this.colors = new Float32Array(this.count * 3);
        this.indices = new Float32Array(this.count);

        this.mouse = new THREE.Vector3(0, 0, 0);
        this.isMouseDown = false;

        this.init();
    }

    init() {
        this.geometry = new THREE.BufferGeometry();

        // Initialize random positions
        for (let i = 0; i < this.count; i++) {
            const x = (Math.random() - 0.5) * 200;
            const y = (Math.random() - 0.5) * 100;
            const z = (Math.random() - 0.5) * 50;

            this.positions[i * 3] = x;
            this.positions[i * 3 + 1] = y;
            this.positions[i * 3 + 2] = z;

            this.targets[i * 3] = x;
            this.targets[i * 3 + 1] = y;
            this.targets[i * 3 + 2] = z;

            this.velocities[i * 3] = 0;
            this.velocities[i * 3 + 1] = 0;
            this.velocities[i * 3 + 2] = 0;

            this.colors[i * 3] = 0.2;
            this.colors[i * 3 + 1] = 0.8;
            this.colors[i * 3 + 2] = 1.0;
        }

        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

        this.material = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uMouse: { value: new THREE.Vector3(0, 0, 0) }
            },
            vertexShader,
            fragmentShader,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.particles);
    }

    morphToText(text) {
        if (this.particles) this.particles.rotation.set(0, 0, 0); // STABILITY

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Dynamic width based on text length to prevent cutting
        const fontSize = 80;
        ctx.font = `bold ${fontSize}px Arial`;
        const textMetrics = ctx.measureText(text);

        // Add padding
        canvas.width = Math.max(textMetrics.width + 100, 400);
        canvas.height = 300;

        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'white';
        // Re-set font after resize (context resets)
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);

        // 2. Sample pixels
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const validPoints = [];

        for (let y = 0; y < canvas.height; y += 3) {
            for (let x = 0; x < canvas.width; x += 3) {
                const index = (y * canvas.width + x) * 4;
                if (data[index] > 128) { // If pixel is bright
                    // Center and scale
                    const posX = (x - canvas.width / 2) * 1.1;
                    const posY = -(y - canvas.height / 2) * 1.1;
                    validPoints.push({ x: posX, y: posY, z: 0 });
                }
            }
        }

        // 3. Assign targets
        for (let i = 0; i < this.count; i++) {
            let pt;
            if (i < validPoints.length) {
                pt = validPoints[i];
                // Shuffle logic? Just sequential is fine or random index
                // To avoid 'row' scanning look, maybe existing random assign is better?
                // But efficient mapping requires care.
                // Let's just use random shuffle of validPoints if we wanted, 
                // but direct assignment is fastest and usually looks ok for 'morph'.
                // Using random index from validPoints to fill gaps
            }

            if (validPoints.length > 0) {
                if (i < validPoints.length) {
                    pt = validPoints[i];
                } else {
                    pt = validPoints[Math.floor(Math.random() * validPoints.length)];
                    pt = { x: pt.x, y: pt.y, z: 500 }; // Hide extras far away
                }
            } else {
                pt = { x: 0, y: 0, z: 0 };
            }

            this.targets[i * 3] = pt.x * 2.5;
            this.targets[i * 3 + 1] = pt.y * 2.5;
            this.targets[i * 3 + 2] = pt.z;
        }
    }

    morphToHeart() {
        if (this.particles) this.particles.rotation.set(0, 0, 0); // STABILITY

        // Solid Heart
        const scale = 3.5;

        for (let i = 0; i < this.count; i++) {
            const t = Math.random() * Math.PI * 2;

            const bx = 16 * Math.pow(Math.sin(t), 3);
            const by = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

            const r = Math.sqrt(Math.random());

            const x = bx * r * scale;
            const y = by * r * scale;

            this.targets[i * 3] = x + (Math.random() - 0.5) * 5;
            this.targets[i * 3 + 1] = y + (Math.random() - 0.5) * 5;
            this.targets[i * 3 + 2] = (Math.random() - 0.5) * 40; // Depth
        }
    }

    // morphToTorus removed

    update(dt, interactPos) {
        const positions = this.geometry.attributes.position.array;

        for (let i = 0; i < this.count; i++) {
            const px = positions[i * 3];
            const py = positions[i * 3 + 1];
            const pz = positions[i * 3 + 2];

            const tx = this.targets[i * 3];
            const ty = this.targets[i * 3 + 1];
            const tz = this.targets[i * 3 + 2];

            let fx = (tx - px) * 10.0; // Faster speed (doubled from 5.0)
            let fy = (ty - py) * 10.0;
            let fz = (tz - pz) * 10.0;

            // Random movement / noise
            fx += (Math.random() - 0.5) * 5;
            fy += (Math.random() - 0.5) * 5;
            fz += (Math.random() - 0.5) * 5;

            this.velocities[i * 3] += fx * dt;
            this.velocities[i * 3 + 1] += fy * dt;
            this.velocities[i * 3 + 2] += fz * dt;

            // Friction
            this.velocities[i * 3] *= 0.90;
            this.velocities[i * 3 + 1] *= 0.90;
            this.velocities[i * 3 + 2] *= 0.90;

            positions[i * 3] += this.velocities[i * 3] * dt;
            positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt;
            positions[i * 3 + 2] += this.velocities[i * 3 + 2] * dt;
        }

        this.geometry.attributes.position.needsUpdate = true;
        this.material.uniforms.uTime.value += dt;
    }
}
