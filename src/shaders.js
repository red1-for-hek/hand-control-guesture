export const vertexShader = `
uniform float uTime;
uniform float uFriction;
uniform vec3 uMouse;
uniform float uHoverRadius;

attribute vec3 aCoordinates; // Target position (text shape)
attribute float aSpeed;
attribute float aOffset;
attribute float aPress;
attribute vec3 aDirection;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec3 pos = position; // Current position
  vec3 target = aCoordinates; // Target position forming the text
  
  // Particle movement logic handled in JS or simplified here?
  // For high performance with 100k particles, basic physics in shader is good.
  // But sophisticated flocking is hard in vertex shader without GPGPU.
  // We'll stick to updating positions in JS for complex logic (MediaPipe interaction)
  // OR use a GPGPU approach. 
  
  // For this viral demo, we want smooth morphing. 
  // We will assume 'position' buffer is updated every frame by JS or GPGPU.
  // Actually, updating 100k points in JS and uploading buffer is feasible but heavy.
  // Let's try to do simple interpolation in shader if possible, or stick to JS for maximum control.
  
  // If we stick to JS for physics, this shader is just a pass-through with sizing.
  
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  // Size
  gl_PointSize = 10.0 * (100.0 / -mvPosition.z); // Increased from 4.0 to 10.0 for massive glow
  gl_Position = projectionMatrix * mvPosition;
  
  // Glowing effect
  vColor = vec3(0.2, 0.8, 1.0); // Cyan glow
  vAlpha = 1.0;
}
`;

export const fragmentShader = `
uniform float uTime;
varying vec3 vColor;
varying float vAlpha;

void main() {
  // Circular particle
  float r = distance(gl_PointCoord, vec2(0.5));
  if (r > 0.5) discard;
    // intense center
    float strength = 1.0 - (r * 2.0);
    strength = pow(strength, 1.2); // Lower power = fatter, brighter glow (was 1.5)
    
    gl_FragColor = vec4(vColor * 1.5, strength); // Boost color brightnessow);
}
`;
