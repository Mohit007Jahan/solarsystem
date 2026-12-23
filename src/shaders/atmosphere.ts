export const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunPos;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunPos - vWorldPos);

    // Outward-facing Fresnel rim glow
    float rim = pow(clamp(1.0 - max(dot(vNormal, viewDir), 0.0), 0.0, 1.0), 3.0);
    // Stronger on the Sun-lit hemisphere
    float daySide = smoothstep(-0.35, 0.55, dot(vNormal, sunDir));
    float alpha = rim * (0.18 + 0.82 * daySide) * uIntensity;

    gl_FragColor = vec4(uColor, alpha);
  }
`;
