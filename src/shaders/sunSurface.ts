export const SUN_SURFACE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SUN_SURFACE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  // Lightweight procedural plasma shimmer (no expensive 3D fBm loops)
  float waveNoise(vec2 p, float t) {
    float a = sin(p.x * 18.0 + t * 0.9) * cos(p.y * 14.0 - t * 0.7);
    float b = sin((p.x + p.y) * 29.0 - t * 1.15) * 0.5;
    float c = cos((p.x - p.y * 1.3) * 43.0 + t * 0.65) * 0.25;
    return (a + b + c) / 1.75;
  }

  void main() {
    vec2 drift = vec2(uTime * 0.004, sin(uTime * 0.15) * 0.002);
    vec3 tex = texture2D(uMap, vUv + drift).rgb;

    float shimmer = waveNoise(vUv, uTime);
    vec3 plasma = mix(vec3(1.0, 0.42, 0.05), vec3(1.0, 0.93, 0.55), 0.5 + 0.5 * shimmer);

    // Subtle limb brightening on outer rim
    float rim = pow(clamp(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 0.0, 1.0), 2.5);
    vec3 color = tex * (0.94 + 0.14 * shimmer) + plasma * rim * 0.42;

    gl_FragColor = vec4(color, 1.0);
  }
`;
