export const SUN_GLOW_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SUN_GLOW_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // Rendered with THREE.BackSide: vertex normal still points outward, so -vNormal faces the camera.
    // Center of halo has dot == 1.0 (bright), outer silhouette edge has dot == 0.0 (transparent).
    float centerGlow = clamp(dot(-vNormal, vViewDir), 0.0, 1.0);
    float pulse = 0.94 + 0.06 * sin(uTime * 1.4);
    float intensity = pow(centerGlow, 3.2) * pulse;

    vec3 inner = vec3(1.0, 0.86, 0.42);
    vec3 outer = vec3(0.98, 0.40, 0.06);
    vec3 color = mix(outer, inner, clamp(centerGlow * 1.2, 0.0, 1.0));

    gl_FragColor = vec4(color, intensity * 0.9);
  }
`;
