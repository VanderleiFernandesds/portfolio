// Shaders da cena, extraídos do build original sem alterações.

/** Sombra de contato: retângulo arredondado com borda esfumada (distância assinada). */
export const shadowVertexShader = /* glsl */ `
varying vec2 vPoint;
void main() {
  vPoint = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const shadowFragmentShader = /* glsl */ `
uniform float uOpacity;
uniform float uSpread;
uniform float uRadius;
uniform vec2 uHalf;
varying vec2 vPoint;
void main() {
  vec2 q = abs(vPoint) - (uHalf - uRadius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float shade = 1.0 - smoothstep(-0.14, uSpread, d);
  gl_FragColor = vec4(0.0, 0.0, 0.0, shade * shade * uOpacity);
}
`;

/** Partículas: cada instância vira um traço que vai da cauda à cabeça ao longo da profundidade. */
export const streakVertexShader = /* glsl */ `
attribute vec4 aSeed;
uniform float uTravel;
uniform float uLength;
uniform float uSize;
uniform float uTime;
uniform vec2 uAxis;
uniform vec2 uResolution;
varying vec2 vLocal;
varying float vSpan;
varying float vRadius;
varying float vFade;
varying float vTone;

const float NEAR = 1.6;
const float RANGE = 58.0;

void main() {
  float pace = 0.6 + aSeed.w * 0.8;
  float depth = NEAR + mod(aSeed.z * RANGE + uTravel * pace, RANGE);
  float trail = max(depth - uLength * pace, NEAR * 0.6);
  vec4 clipHead =
    projectionMatrix * vec4(aSeed.xy + uAxis * depth, -depth, 1.0);
  vec4 clipTail =
    projectionMatrix * vec4(aSeed.xy + uAxis * trail, -trail, 1.0);
  vec3 ndcHead = clipHead.xyz / clipHead.w;
  vec3 ndcTail = clipTail.xyz / clipTail.w;
  vec2 pixelHead = ndcHead.xy * uResolution * 0.5;
  vec2 pixelTail = ndcTail.xy * uResolution * 0.5;
  vec2 span = pixelHead - pixelTail;
  float extent = length(span);
  float reach = min(extent, uResolution.y * 0.3);
  vec2 along = extent > 0.001 ? span / extent : vec2(0.0, 1.0);
  vec2 across = vec2(-along.y, along.x);

  float radius =
    uSize * (0.5 + aSeed.w * 0.8) * clamp(9.0 / depth, 0.3, 1.3);
  float pad = radius * 2.6;
  float offset = mix(-pad, reach + pad, position.x);
  vec2 pixel =
    pixelHead - along * (reach - offset) + across * position.y * pad;
  float share = clamp(offset / max(reach, 0.001), 0.0, 1.0);
  gl_Position = vec4(
    pixel / (uResolution * 0.5),
    mix(ndcTail.z, ndcHead.z, share),
    1.0
  );

  vLocal = vec2(offset, position.y * pad);
  vSpan = reach;
  vRadius = radius;
  float twinkle =
    0.86 + 0.14 * sin(uTime * (1.1 + aSeed.w * 2.0) + aSeed.z * 40.0);
  vFade =
    smoothstep(NEAR, NEAR + 3.0, depth) *
    (1.0 - smoothstep(RANGE * 0.42, RANGE * 0.9, depth)) *
    twinkle;
  vTone = fract(aSeed.w * 7.31);
}
`;

export const streakFragmentShader = /* glsl */ `
uniform float uOpacity;
uniform vec3 uCore;
uniform vec3 uTint;
uniform vec3 uWarm;
varying vec2 vLocal;
varying float vSpan;
varying float vRadius;
varying float vFade;
varying float vTone;

void main() {
  float t = clamp(vLocal.x / max(vSpan, 0.001), 0.0, 1.0);
  float stretched = smoothstep(0.0, vRadius * 3.0, vSpan);
  float width = vRadius * mix(1.0, mix(0.2, 1.0, pow(t, 0.7)), stretched);
  float beyond = vLocal.x - clamp(vLocal.x, 0.0, vSpan);
  float d = length(vec2(beyond, vLocal.y)) / width;
  float core = exp(-d * d * 2.4);
  float halo = exp(-d * d * 0.42);
  float lead = mix(1.0, pow(t, 1.7), stretched);
  float side = clamp(vLocal.y / width, -1.6, 1.6);
  vec3 fringe = mix(uTint, uWarm, smoothstep(-0.5, 1.4, side) * 0.55);
  float glow = halo * 0.5 + core * 1.15;
  vec3 tone =
    (fringe * halo * 0.5 + mix(fringe, uCore, 0.8) * core * 1.15) /
    max(glow, 0.0001);
  float strength = lead * vFade * uOpacity * (0.5 + vTone * 0.6);
  float alpha = clamp(glow * strength, 0.0, 1.0);
  gl_FragColor = vec4(tone * alpha, alpha);
}
`;
