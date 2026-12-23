export const URANUS_RING_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const URANUS_RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform vec3 uSunPos;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - uInnerRadius) / (uOuterRadius - uInnerRadius), 0.0, 1.0);

    float fade = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.92, 1.0, t));
    // Narrow delicate icy ringlets inspired by Uranus's epsilon/delta/gamma rings
    float epsilon = smoothstep(0.76, 0.80, t) * (1.0 - smoothstep(0.86, 0.90, t)) * 0.9;
    float innerBands = (0.35 + 0.3 * sin(t * 72.0)) * smoothstep(0.08, 0.25, t) * (1.0 - smoothstep(0.65, 0.72, t)) * 0.55;
    float density = clamp((epsilon + innerBands) * fade, 0.0, 1.0);

    vec3 sunDir = normalize(uSunPos - vWorldPos);
    vec3 n = gl_FrontFacing ? vWorldNormal : -vWorldNormal;
    float lit = 0.45 + 0.55 * abs(dot(n, sunDir));

    vec3 color = mix(vec3(0.55, 0.72, 0.80), vec3(0.78, 0.92, 0.96), t) * lit;
    gl_FragColor = vec4(color, density * 0.46);
  }
`;
