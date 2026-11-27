
import * as THREE from 'three';
import { EffectComposer }  from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }      from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const N = window._N;   // 15 000

/* ── Rescale scatter-z to ±2 ─────────────────────────────────────── */

/* ── RENDERER / SCENE / CAMERA ──────────────────────────────────── */
/* The bloom pass below re-renders the scene through a multi-pass blur at whatever resolution
   the renderer is set to — on a phone GPU, a devicePixelRatio of 2-3 combined with that pass
   is real fill-rate cost for a difference that's barely visible on a small screen held at
   arm's length. Capping it a little tighter on narrow viewports (where "narrow" is a reasonable
   proxy for "likely a phone GPU, not a desktop one") trades an imperceptible sharpness loss for
   a meaningful reduction in per-frame work. */
function computeEffectiveDPR() {
  const cap = innerWidth <= 768 ? 1.5 : 2;
  return Math.min(devicePixelRatio, cap);
}
const canvas   = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(computeEffectiveDPR());
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping         = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene  = new THREE.Scene();


const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
/* At a fixed 50deg vertical FOV, visible half-width at a given distance scales directly with
   aspect ratio — on a narrow/tall phone aspect (~0.4-0.5) the frustum can end up narrower than
   the shapes' own ~2.2-unit radius even after SHAPE_CX above has centered them, clipping their
   outer edges. Pulling the camera back on low-aspect viewports keeps the full shape in frame
   without needing to shrink or otherwise touch the shapes' own geometry. Landscape/desktop
   (aspect >= 0.7) is untouched. */
const BASE_CAMERA_Z = (function () {
  const MIN_Z = 10, MAX_Z = 14;
  const aspect = innerWidth / innerHeight;
  const t = Math.min(1, Math.max(0, (0.7 - aspect) / (0.7 - 0.4)));
  return MIN_Z + (MAX_Z - MIN_Z) * t;
})();
/* ── Responsive service-shape vertical pull-up ────────────────────────
   Paired with MOBILE_SVC_SCALE above: shrinking the service shapes around their own center only
   gains back room symmetrically (a little off their top AND their bottom), but the copy panel
   only needs room at the bottom. Translating the camera itself down — rather than moving each
   shape's geometry, which would mean touching every generator and its separately hardcoded
   edge-builder a second time — shifts everything the camera sees (including the hero brain) up
   on screen by the same amount, for free, with no rotation/perspective skew: the camera keeps
   looking straight down -Z, just from a lower vantage point.

   With position and lookAt translated together (no tilt), a shape at world Y=0 always frames
   dead center of the viewport (50%) when this shift is 0 — that's the ~28%-68% band the service
   shapes measure out to on desktop. Below 900px the copy panel docks across the bottom 52vh of
   the viewport (see .strategy-copy's own media query), so only the top 48% is actually free —
   leaving the shape centered on the *full* viewport means it's centered too low in that reduced
   strip, clipping into the panel at the bottom while leaving a dead gap between the header and
   the shape at the top. Solving for the shift that instead centers it within that 48% strip
   (using the same FOV/BASE_CAMERA_Z the frustum math above already derived) removes that gap and
   scales correctly across phone aspect ratios, rather than a flat guess tuned for one device.
   Desktop (w >= 900) computes 0 and is untouched. */
const MOBILE_SVC_Y_SHIFT = (function () {
  const w = innerWidth;
  if (w >= 900) return 0;
  const TARGET_CENTER_FRAC = 0.26; // vertical center of the free strip above the docked panel, with a little headroom left near the header
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const fullShift = 2 * (0.5 - TARGET_CENTER_FRAC) * tanHalfFov * BASE_CAMERA_Z;
  const t = Math.min(1, (900 - w) / (900 - 480));
  return fullShift * t;
})();
/* Applied progressively in tick() (camera.position.y = -MOBILE_SVC_Y_SHIFT * scrollSm1) rather
   than baked in here: the hero brain sits on this same shared camera before any scrolling has
   happened, framed for the *unshifted* 50%-centered composition its own layout (heading/CTAs
   overlapping it) was built around. Applying the full service-shape shift from frame one would
   pull the brain up into the header along with it. Ramping it in across scrollSm1 (the brain's
   own scatter phase — already chaotic/mid-dissolve, so a moving camera there goes unnoticed)
   means it's fully in place by the time any service shape starts forming, without touching the
   hero's framing at all. */
camera.position.set(0, 0, BASE_CAMERA_Z);
camera.lookAt(0, 0, 0);

/* ── Responsive brain scale ──────────────────────────────────────────
   Unlike the shapes below (bulb, Rubik's cube, monitor, rocket, sparkle), which are all
   procedurally generated and deliberately normalized to a shared ~2.2-unit radius, the hero
   brain is loaded straight from captured particle data (BRAIN_POS, decoded above) at its own
   native scale — a ~4.3-unit half-width. BASE_CAMERA_Z's pull-back on narrow/portrait aspect
   ratios was tuned against that shared 2.2-unit radius, so on a phone it isn't nearly enough to
   keep the brain's own wider silhouette from spilling past the left/right edges of the frame.
   Scaling the brain's own geometry down to fit the actual horizontal frustum at whatever
   BASE_CAMERA_Z resolved to (rather than pulling the camera back further, which would needlessly
   shrink every other shape too) fixes that without touching the shared camera math. Desktop
   (wide aspect, plenty of horizontal frustum to spare) computes a scale >= 1 and is untouched. */
const BRAIN_HALF_W = 4.4; // just past BRAIN_POS's actual ~4.37 max, room for the intro's own breathing scale
const BRAIN_FIT_MARGIN = 0.9;
const frustumHalfW = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * BASE_CAMERA_Z * camera.aspect;
const BRAIN_SCALE = Math.min(1, (frustumHalfW * BRAIN_FIT_MARGIN) / BRAIN_HALF_W);
if (BRAIN_SCALE < 1) {
  for (let i = 0; i < BRAIN_POS.length; i++) BRAIN_POS[i] *= BRAIN_SCALE;
}

/* ── POST-PROCESSING ─────────────────────────────────────────────── */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
/* Same phone-GPU reasoning as computeEffectiveDPR() above, applied to bloom's own internal
   render-target resolution: strength/radius/threshold (its actual visual character) are
   untouched, only how many pixels it does that blur work at. */
const BLOOM_RES_SCALE = innerWidth <= 768 ? 0.65 : 1;
const bloom = new UnrealBloomPass(
  new THREE.Vector2(innerWidth * BLOOM_RES_SCALE, innerHeight * BLOOM_RES_SCALE),
  0.25,  // initial strength
  0.60,  // radius
  0.0    // threshold
);
composer.addPass(bloom);

/* ── PER-PARTICLE RANDOMS ────────────────────────────────────────── */
const aPhase = new Float32Array(N);
const aSzVar = new Float32Array(N);
for (let i = 0; i < N; i++) {
  aPhase[i] = Math.random() * Math.PI * 2;
  aSzVar[i] = 0.5 + Math.random() * 1.0;
}

/* ── BUFFER GEOMETRY ─────────────────────────────────────────────── */
const geo = new THREE.BufferGeometry();
geo.setAttribute('position',       new THREE.BufferAttribute(SCATTER_POS,    3));
geo.setAttribute('aTarget',        new THREE.BufferAttribute(BRAIN_POS,      3));
geo.setAttribute('aKing',          new THREE.BufferAttribute(KING_POS,       3));
geo.setAttribute('aCube',          new THREE.BufferAttribute(CUBE_POS,       3));
geo.setAttribute('aScatterBright', new THREE.BufferAttribute(SCATTER_BRIGHT, 1));
geo.setAttribute('aBrainBright',   new THREE.BufferAttribute(BRAIN_BRIGHT,   1));
geo.setAttribute('aKingBright',    new THREE.BufferAttribute(KING_BRIGHT,    1));
geo.setAttribute('aCubeBright',    new THREE.BufferAttribute(CUBE_BRIGHT,    1));
geo.setAttribute('aPhase',         new THREE.BufferAttribute(aPhase,         1));
geo.setAttribute('aSzVar',         new THREE.BufferAttribute(aSzVar,         1));
geo.setAttribute('aMonitor',       new THREE.BufferAttribute(MONITOR_POS,    3));
geo.setAttribute('aMonitorBright', new THREE.BufferAttribute(MONITOR_BRIGHT, 1));
geo.setAttribute('aRocket',        new THREE.BufferAttribute(ROCKET_POS,             3));
geo.setAttribute('aRocketBright',  new THREE.BufferAttribute(ROCKET_BRIGHT,          1));

/* ── VERTEX SHADER ───────────────────────────────────────────────── */
const vShader = /* glsl */`
  attribute vec3  aTarget;
  attribute vec3  aKing;
  attribute vec3  aCube;
  attribute vec3  aMonitor;
  attribute vec3  aRocket;
  attribute float aScatterBright;
  attribute float aBrainBright;
  attribute float aKingBright;
  attribute float aCubeBright;
  attribute float aMonitorBright;
  attribute float aRocketBright;
  attribute float aPhase;
  attribute float aSzVar;

  uniform float uProgress;
  uniform float uTime;
  uniform float uDPR;
  uniform float uScroll;
  uniform float uKingProg;
  uniform float uPyramidDissolve;
  uniform float uCubeProg;
  uniform float uMonitorProg;
  uniform float uRocketProg;
  uniform float uRocket2Prog;
  uniform float uPulseProgress;
  uniform float uPulseIntensity;

  varying vec3  vCol;
  varying float vAlpha;

  float eio(float t){
    if(t<=0.0) return 0.0; if(t>=1.0) return 1.0;
    return t < 0.5
      ? pow(2.0, 20.0*t - 10.0) / 2.0
      : (2.0 - pow(2.0, -20.0*t + 10.0)) / 2.0;
  }

  /* Rodrigues rotation around the Rubik's cube's fixed world-space twist axis
     (see CUBE_TWIST_AXIS_GLSL) — spins the top layer's already-tilted world
     position live by ang radians without needing per-particle local
     (pre-tilt) coordinates. ang=0 for rigid-body particles leaves p unchanged. */
  vec3 cubeTwist(vec3 p, float ang){
    if(ang == 0.0) return p;
    vec3 center = vec3(${SHAPE_CX_GLSL}, 0.0, 0.0);
    vec3 axis = ${CUBE_TWIST_AXIS_GLSL};
    vec3 rel = p - center;
    float c = cos(ang), s = sin(ang);
    return center + rel*c + cross(axis, rel)*s + axis*dot(axis, rel)*(1.0-c);
  }

  /* Is this Rubik's-cube particle in the top (spinning) layer? Encoded as the
     sign of aMonitorBright at generation time (see place() in
     generateRubiksCubePositions) rather than inferred from world position —
     corner posts and the seam ring sit exactly on the y=1/3 body boundary,
     where a position-based test is ambiguous and shears rigid lines into
     diagonals once the twist animates. */
  float cubeTopFactor(float signedBright){
    return step(signedBright, 0.0);
  }

  /* Filled 4-point "AI" sparkle — a superellipse silhouette, replacing the
     old typographic monogram: one primary spark plus two mirrored accents.
     Particles are scattered across the shape's *area* (angle + sqrt of a
     radial fraction) rather than traced along an outline like the old
     letter strokes, so each spark reads as a solid lit volume, not a wire. */
  const float SPK_N         = 0.55;   // tip sharpness / pinch
  const float SPK_R_MAIN    = 1.00;   // local units, pre scale-up (see AI SPARKLE EDGES, S=2.20) — brings the cluster's footprint in line with the Rubik's cube's ~2.2-unit circumradius
  const float SPK_ACC_RATIO = 0.25;
  const float SPK_THICK     = 0.174;
  const vec2  SPK_OFF_A     = vec2( 0.67,  0.75) * SPK_R_MAIN;
  const vec2  SPK_OFF_B     = vec2( 0.67, -0.75) * SPK_R_MAIN;
  const float SPK_ACC_Z     = 0.30 * SPK_R_MAIN;

  float sparkleEdge(float theta){
    float c = pow(abs(cos(theta)), SPK_N);
    float s = pow(abs(sin(theta)), SPK_N);
    return pow(c + s, -1.0 / SPK_N);
  }

  vec3 sparkleFill(vec2 c, float R, float zOff, float ang, float rad, float vz){
    float r = sparkleEdge(ang) * R * sqrt(rad);
    vec2  p = c + vec2(cos(ang), sin(ang)) * r;
    return vec3(${SHAPE_CX_GLSL} + p.x, p.y, zOff + vz * SPK_THICK);
  }

  vec3 aiSparklePos(float t){
    float ang = fract(sin(aPhase * 112.90) * 51234.7) * 6.28318530718;
    float rad = fract(sin(aPhase * 68.233) * 37281.9);
    float vz  = fract(sin(aPhase * 91.771) * 26183.4) * 2.0 - 1.0;

    /* particle budget split by silhouette area: ~87% main, ~6.5% each accent */
    if(t < 0.8730){
      return sparkleFill(vec2(0.0), SPK_R_MAIN, 0.0, ang, rad, vz);
    } else if(t < 0.9365){
      return sparkleFill(SPK_OFF_A, SPK_R_MAIN * SPK_ACC_RATIO, SPK_ACC_Z, ang, rad, vz);
    } else {
      return sparkleFill(SPK_OFF_B, SPK_R_MAIN * SPK_ACC_RATIO, SPK_ACC_Z, ang, rad, vz);
    }
  }

  void main(){
    /* ── intro: scatter → brain ──────────────────────────────── */
    float lag = 0.10 * fract(aPhase * 0.15915);
    float lp  = clamp((uProgress - lag)/(1.0-lag), 0.0, 1.0);
    float ep  = eio(lp);

    float ds = 1.0 - ep;
    vec3 drift = vec3(
      sin(uTime*0.38 + aPhase      ) * 0.08,
      cos(uTime*0.31 + aPhase*1.5  ) * 0.06,
      sin(uTime*0.25 + aPhase*0.9  ) * 0.05
    ) * ds;

    vec3 pos = mix(position + drift, aTarget, ep);
    pos *= 1.0 + sin(uTime*1.8 + aPhase*2.5) * 0.008 * ep * ep;

    /* ── scroll: brain → dissolve → scatter ─────────────────── */
    float dis_lag = 0.13 * fract(aPhase * 0.31831 + 0.37);
    float dlp = clamp((uScroll - dis_lag) / (1.0 - dis_lag + 0.001), 0.0, 1.0);
    float dep = eio(dlp);

    /* Stage 1 (0-0.33): outer nodes drift, connections weaken */
    float stage1 = clamp(uScroll / 0.33, 0.0, 1.0);
    /* Stage 2 (0.33-0.66): silhouette dissolves, depth expands */
    float stage2 = clamp((uScroll - 0.33) / 0.33, 0.0, 1.0);
    /* Stage 3 (0.66-1.0): full scatter like deep space */
    float stage3 = clamp((uScroll - 0.66) / 0.34, 0.0, 1.0);

    /* Organic drift — slow, fluid, cinematic */
    float slowTime = uTime * 0.12;
    vec3 organicDrift = vec3(
      sin(aPhase * 1.23 + slowTime) * 1.4,
      cos(aPhase * 0.91 + slowTime * 0.8) * 1.2,
      sin(aPhase * 1.67 + slowTime * 1.1) * 0.9
    );

    /* Expand scatter positions outward as depth increases */
    float expandScale = 1.0 + dep * 2.5 + stage3 * 1.5;
    vec3 scatterTarget = position * expandScale + organicDrift * dep;

    /* Smooth mix: brain pos → scatter target */
    pos = mix(pos, scatterTarget, dep);

    /* Subtle camera-pull during stage 2-3 (particles float toward viewer) */
    pos.z += stage2 * stage2 * dep * 0.6;

    /* ── scroll phase 2: scatter → ace card ─────────────────────── */
    float cube_lag = 0.10 * fract(aPhase * 0.29183 + 0.20);
    float clp2 = clamp((uCubeProg - cube_lag)/(1.0 - cube_lag + 0.001), 0.0, 1.0);
    float cep = eio(clp2);
    float cubeBlend = smoothstep(0.0, 0.05, uCubeProg);

    float breathe3 = 1.0 + sin(uTime * 0.75 + aPhase * 1.5) * 0.004 * cep;
    float flicker3 = 1.0 + sin(uTime * 4.2  + aPhase * 3.1) * 0.002 * cep;
    vec3 cubeTarget = aCube * breathe3 * flicker3;
    /* Direct morph: each particle travels straight from wherever it currently
       sits to its ace-card target, no scatter-into-deep-space detour along
       the way (that V-path is what used to read as "dissolve fully, then
       reform" instead of one continuous motion — see uCubeProg/uKingProg/etc
       here vs. the untouched intro/uScroll scatter above, which is a
       deliberate one-time effect, not a per-shape transition). */
    vec3 cubeFinal = mix(pos, cubeTarget, cep);
    pos = mix(pos, cubeFinal, cubeBlend);

    /* ── scroll phase 3: ace card → scatter → bulb ────────────── */
    float king_lag = 0.10 * fract(aPhase * 0.27183 + 0.15);
    float klp = clamp((uKingProg - king_lag) / (1.0 - king_lag + 0.001), 0.0, 1.0);
    float kep = eio(klp);
    float kingBlend = smoothstep(0.0, 0.06, uKingProg);

    float breathe = 1.0 + sin(uTime * 0.75 + aPhase * 1.5) * 0.004 * kep;
    float flicker = 1.0 + sin(uTime * 4.2  + aPhase * 3.1) * 0.002 * kep;
    vec3 kingPos = aKing * breathe * flicker;

    /* Direct morph — see the cube phase's comment above */
    vec3 kingFinal = mix(pos, kingPos, kep);
    pos = mix(pos, kingFinal, kingBlend);

    /* ── scroll phase 4: bulb → scatter → Rubik's cube (self-assembling) ──
       Lag is driven by brightness, not a dedicated attribute (GPU attribute
       budget is maxed out): bright joints lock in first, dim haze settles last.
       aMonitorBright's sign doubles as the top-layer flag (see place() in
       generateRubiksCubePositions) so magnitude is read via abs() here. */
    float mon_lag = 0.10 * (1.0 - abs(aMonitorBright));
    float mlp = clamp((uMonitorProg - mon_lag)/(1.0 - mon_lag + 0.001), 0.0, 1.0);
    float mep = eio(mlp);
    float monBlend = smoothstep(0.0, 0.05, uMonitorProg);
    float breathe4 = 1.0 + sin(uTime * 0.75 + aPhase * 1.5) * 0.003 * mep;
    float flicker4 = 1.0 + sin(uTime * 4.2  + aPhase * 3.1) * 0.002 * mep;
    /* Oscillating twist: the top layer spins back and forth between solved
       (0°) and doubly-twisted (40°) on a slow ~31s cycle, reading as a cube
       being actively worked on rather than frozen mid-turn. Amplitude is
       gated by mep so it ramps in only once the shape has assembled, instead
       of fighting the fly-in blend below. Base+amp both 0.349066 rad (20°). */
    float twistAng = 0.349066 * (1.0 + sin(uTime * 0.2) * mep) * cubeTopFactor(aMonitorBright);
    vec3 monTarget = cubeTwist(aMonitor, twistAng) * breathe4 * flicker4;
    /* Direct morph — see the cube phase's comment above */
    vec3 monFinal = mix(pos, monTarget, mep);
    pos = mix(pos, monFinal, monBlend);

    /* ── scroll phase 5: monitor → scatter → growth ─────────────── */
    float rkt_lag = 0.10 * fract(aPhase * 0.33219 + 0.30);
    float rlp = clamp((uRocketProg - rkt_lag)/(1.0 - rkt_lag + 0.001), 0.0, 1.0);
    float rep = eio(rlp);
    float rktBlend = smoothstep(0.0, 0.05, uRocketProg);
    float breathe5 = 1.0 + sin(uTime * 0.75 + aPhase * 1.5) * 0.003 * rep;
    float flicker5 = 1.0 + sin(uTime * 4.2  + aPhase * 3.1) * 0.002 * rep;
    vec3 rktTarget = aRocket * breathe5 * flicker5;
    /* Direct morph — see the cube phase's comment above */
    vec3 rktFinal = mix(pos, rktTarget, rep);
    pos = mix(pos, rktFinal, rktBlend);

    /* ── scroll phase 6: rocket → AI sparkle ─────────────────────── */
    float rkt2_lag = 0.10 * fract(aPhase * 0.35317 + 0.35);
    float r2lp = clamp((uRocket2Prog - rkt2_lag)/(1.0 - rkt2_lag + 0.001), 0.0, 1.0);
    float r2ep = eio(r2lp);
    float rkt2Blend = smoothstep(0.0, 0.05, uRocket2Prog);
    float breathe6 = 1.0 + sin(uTime * 0.55 + aPhase * 1.6) * 0.003 * r2ep;
    float flicker6 = 1.0 + sin(uTime * 3.5  + aPhase * 2.5) * 0.002 * r2ep;
    /* Every particle lands inside one of the 3 sparks — no separate
       background-scatter pool, so the cluster silhouette stays clean
       rather than sitting inside a hazy rectangular dust halo. */
    float chipT = fract(sin(aPhase * 127.1) * 43758.5453);
    vec3 chipRaw = aiSparklePos(chipT);
    chipRaw.x = ${SHAPE_CX_GLSL} + (chipRaw.x - (${SHAPE_CX_GLSL})) * (2.20 * ${MOBILE_SVC_SCALE_GLSL});
    chipRaw.y *= 2.20 * ${MOBILE_SVC_SCALE_GLSL};
    chipRaw.z *= 2.20 * ${MOBILE_SVC_SCALE_GLSL};
    vec3 chipBase = chipRaw;
    vec3 rkt2Target = chipBase * breathe6 * flicker6;
    pos = mix(pos, rkt2Target, rkt2Blend * r2ep);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    float camDist = length((modelViewMatrix * vec4(pos,1.0)).xyz);

    /* ── brightness ─────────────────────────────────────────── */
    float bright = mix(aScatterBright, aBrainBright, ep);
    bright = mix(bright, aScatterBright, dep);

    /* Neural activity: only while the brain is fully formed and idle (hero) */
    float brainAlive = ep * (1.0 - dep);

    /* Continuous cluster activation — small pseudo-random neuron groups
       take turns lighting up, staggered by phase, so energy always seems
       to be moving through the network. */
    float cluster      = floor(fract(sin(aPhase * 17.13) * 43758.5453) * 12.0);
    float clusterPhase = cluster * 0.52;
    float clusterWave  = max(0.0, sin(uTime * 0.35 - clusterPhase));
    float clusterPulse = pow(clusterWave, 6.0);
    bright += clusterPulse * 0.32 * brainAlive;

    /* One-shot synchronized "wow" pulse: a single bright shell sweeps
       outward from the brain's core once, ~2s after it forms. */
    float waveR    = uPulseProgress * 5.0;
    float waveDist = abs(length(position) - waveR);
    float waveBand = exp(-waveDist * waveDist * 2.2) * uPulseIntensity;
    bright += waveBand * 0.85 * brainAlive;
    bright = min(bright, 1.6);

    bright = mix(bright, aCubeBright,   cep * cubeBlend);
    bright = mix(bright, aKingBright,   kep * kingBlend);
    bright = mix(bright, abs(aMonitorBright), mep * monBlend);
    bright = mix(bright, aRocketBright,  rep * rktBlend);
    /* Core-and-tip glow: recompute the same (ang, rad) used to place this
       particle in aiSparklePos, so particles near a spark's center and its
       four tip axes read hottest — brightness concentrates at the points,
       like light gathering at the tips of a real sparkle. */
    float aicAng  = fract(sin(aPhase * 112.90) * 51234.7) * 6.28318530718;
    float aicRad  = fract(sin(aPhase * 68.233) * 37281.9);
    float aicTip  = pow(abs(cos(2.0 * aicAng)), 2.0);
    float aicCore = 1.0 - aicRad;
    float aic2Bright = 0.18 + aicCore * aicCore * 0.35 + aicTip * 0.35;
    bright = mix(bright, aic2Bright, r2ep * rkt2Blend);

    float sz = aSzVar * (1.4 + bright * 3.2) * uDPR;
    sz *= 1.0 + stage2 * 0.4 + stage3 * 0.3;
    sz = mix(sz, aSzVar * (1.2 + bright * 2.6) * uDPR, kep * kingBlend);
    sz = mix(sz, aSzVar * (1.2 + bright * 2.6) * uDPR, cep * cubeBlend);
    sz = mix(sz, aSzVar * (1.2 + bright * 2.8) * uDPR, mep * monBlend);
    sz = mix(sz, aSzVar * (1.2 + bright * 2.8) * uDPR, rep * rktBlend);
    sz = mix(sz, aSzVar * (1.2 + bright * 2.8) * uDPR, r2ep * rkt2Blend);
    gl_PointSize = max(1.0, sz * 5.5 / camDist);

    /* ── colours — heyzillion brand palette ──────────────────── */
    /* Deep: #482EAF(0.28,0.18,0.69)  Core: #591ECB(0.35,0.12,0.80)      */
    /* Mid:  #7B3FE4(0.48,0.25,0.89)  Vivid: #905BF9(0.57,0.36,0.98)     */
    /* White: pure crystal white(1.00,1.00,1.00) replaces all cyan         */
    float sb = aScatterBright * aScatterBright;
    vec3 scCol = mix(vec3(0.28,0.18,0.69), vec3(0.57,0.36,0.98), sb);

    float bb2 = aBrainBright * aBrainBright;
    vec3 brCol = mix(vec3(0.35,0.12,0.80), vec3(1.00,1.00,1.00), bb2);

    vec3 spaceCol = mix(vec3(0.08,0.04,0.25), vec3(0.48,0.25,0.89), sb);

    float kb2 = aKingBright * aKingBright;
    vec3 kingCol = mix(vec3(0.28,0.12,0.68), vec3(0.57,0.36,0.98), kb2);

    float cb2 = aCubeBright * aCubeBright;
    vec3 cubeCol = mix(vec3(0.28,0.12,0.68), vec3(0.57,0.36,0.98), cb2);

    vec3 baseCol = mix(scCol, brCol, ep);
    baseCol = mix(baseCol, spaceCol, dep * 0.7);
    vCol    = mix(baseCol, cubeCol, cep * cubeBlend);
    vCol    = mix(vCol, kingCol, kep * kingBlend);

    float mb2 = aMonitorBright * aMonitorBright;
    vec3 monCol = mix(vec3(0.28,0.12,0.68), vec3(0.57,0.36,0.98), mb2);
    vCol = mix(vCol, monCol, mep * monBlend);

    float rb2 = aRocketBright * aRocketBright;
    vec3 rktCol = mix(vec3(0.35,0.12,0.80), vec3(0.57,0.36,0.98), rb2);
    vCol = mix(vCol, rktCol, rep * rktBlend);
    float ab2 = aic2Bright * aic2Bright;
    vec3 aicCol = mix(vec3(0.28,0.12,0.68), vec3(0.57,0.36,0.98), ab2);
    vCol = mix(vCol, aicCol, r2ep * rkt2Blend);

    /* ── alpha ───────────────────────────────────────────────── */
    float baseAlpha    = 0.25 + bright * 0.60 + ep * 0.15;
    float dissolveDip  = 1.0 - stage2 * (1.0 - dep) * 0.4;
    vAlpha = baseAlpha * dissolveDip;
  }
`;

/* ── FRAGMENT SHADER ─────────────────────────────────────────────── */
const fShader = /* glsl */`
  varying vec3  vCol;
  varying float vAlpha;

  void main(){
    vec2  uv   = gl_PointCoord - 0.5;
    float dist = length(uv);
    if(dist > 0.5) discard;

    float halo = pow(1.0 - smoothstep(0.0, 0.5, dist), 1.5);
    float core = 1.0 - smoothstep(0.0, 0.18, dist);
    core = pow(core, 0.7);

    vec3 col = vCol + core * vec3(0.10, 0.05, 0.28);
    gl_FragColor = vec4(col, halo * vAlpha);
  }
`;

/* ── SHADER MATERIAL ─────────────────────────────────────────────── */
const mat = new THREE.ShaderMaterial({
  vertexShader:   vShader,
  fragmentShader: fShader,
  uniforms: {
    uProgress: { value: 0.0 },
    uTime:     { value: 0.0 },
    uDPR:      { value: computeEffectiveDPR() },
    uScroll:   { value: 0.0 },
    uKingProg:        { value: 0.0 },
    uPyramidDissolve: { value: 0.0 },
    uCubeProg:        { value: 0.0 },
    uMonitorProg:     { value: 0.0 },
    uRocketProg:      { value: 0.0 },
    uRocket2Prog:     { value: 0.0 },
    uPulseProgress:   { value: 0.0 },
    uPulseIntensity:  { value: 0.0 },
  },
  blending:    THREE.AdditiveBlending,
  depthWrite:  false,
  transparent: true
});

const points = new THREE.Points(geo, mat);
scene.add(points);

/* ── NEURAL EDGES ────────────────────────────────────────────────── */
(function buildEdges(){
  const SAMP  = 2800;
  const MAXD2 = 0.38 * 0.38;
  const MAXC  = 3;
  const step  = Math.max(1, Math.floor(N / SAMP));
  const verts = [];

  for(let i = 0; i < SAMP; i++){
    const ai = i * step;
    const ax = BRAIN_POS[ai*3], ay = BRAIN_POS[ai*3+1], az = BRAIN_POS[ai*3+2];
    let   c  = 0;
    for(let j = i+1; j < SAMP && c < MAXC; j++){
      const bi = j * step;
      const dx = BRAIN_POS[bi*3]-ax, dy = BRAIN_POS[bi*3+1]-ay, dz = BRAIN_POS[bi*3+2]-az;
      if(dx*dx + dy*dy + dz*dz < MAXD2){
        verts.push(ax,ay,az, BRAIN_POS[bi*3],BRAIN_POS[bi*3+1],BRAIN_POS[bi*3+2]);
        c++;
      }
    }
  }
  if(!verts.length) return;

  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));

  const lm = new THREE.ShaderMaterial({
    uniforms: {
      uProg:   mat.uniforms.uProgress,
      uScroll: mat.uniforms.uScroll
    },
    vertexShader: `
      uniform float uProg;
      uniform float uScroll;
      varying  float vA;
      varying  float vS;
      void main(){
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);
        vA = uProg;
        vS = uScroll;
      }`,
    fragmentShader: `
      varying float vA;
      varying float vS;
      void main(){
        /* Stage 1: edges start weakening; fully gone by 40% scroll */
        float edgeFade = max(0.0, 1.0 - vS * 3.2);
        gl_FragColor = vec4(0.35, 0.12, 0.80, vA * vA * 0.18 * edgeFade);
      }`,
    blending:    THREE.AdditiveBlending,
    depthWrite:  false,
    transparent: true
  });

  scene.add(new THREE.LineSegments(lg, lm));
})();

/* ── BULB EDGES ──────────────────────────────────────────────────────── */
(function buildKingEdges(){
  const CX=SHAPE_CX_MIRROR; // Bulb (Design) — mirrored to the right
  const SCALE=1.47*MOBILE_SVC_SCALE; // must match generateBulbPositions's SCALE
  function tx(x){ return CX+(x-CX)*SCALE; }
  function ty(y){ return y*SCALE; }
  const GY=0.55, RG=1.00;
  const GAP=35*Math.PI/180;
  const A0=-Math.PI/2+GAP, A1=A0+(Math.PI*2-GAP*2);
  const rimR=[tx(CX+RG*Math.cos(A0)), ty(GY+RG*Math.sin(A0))];
  const rimL=[tx(CX+RG*Math.cos(A1)), ty(GY+RG*Math.sin(A1))];

  const NW=0.21, NY0=-0.55, NY1=-0.80;
  const neckTopR=[tx(CX+NW),ty(NY0)], neckTopL=[tx(CX-NW),ty(NY0)];
  const neckBotR=[tx(CX+NW),ty(NY1)], neckBotL=[tx(CX-NW),ty(NY1)];

  const BW=0.24, BY1=-1.35;
  const baseTopR=[tx(CX+BW),ty(NY1)], baseTopL=[tx(CX-BW),ty(NY1)];
  const baseBotR=[tx(CX+BW),ty(BY1)], baseBotL=[tx(CX-BW),ty(BY1)];
  const TIP=[tx(CX),ty(-1.50)];

  const v=[];
  function addSeg(ax,ay,bx,by){ v.push(ax,ay,0, bx,by,0); }
  function addArc(cx,cy,r,a0,a1,n){
    for(let i=0;i<n;i++){
      const t0=a0+(a1-a0)*i/n, t1=a0+(a1-a0)*(i+1)/n;
      v.push(tx(cx+r*Math.cos(t0)),ty(cy+r*Math.sin(t0)),0, tx(cx+r*Math.cos(t1)),ty(cy+r*Math.sin(t1)),0);
    }
  }

  /* Glass globe */
  addArc(CX,GY,RG, A0,A1, 46);
  /* Neck */
  addSeg(rimR[0],rimR[1], neckTopR[0],neckTopR[1]);
  addSeg(rimL[0],rimL[1], neckTopL[0],neckTopL[1]);
  addSeg(neckTopR[0],neckTopR[1], neckBotR[0],neckBotR[1]);
  addSeg(neckTopL[0],neckTopL[1], neckBotL[0],neckBotL[1]);
  /* Screw base shell */
  addSeg(neckBotR[0],neckBotR[1], baseTopR[0],baseTopR[1]);
  addSeg(neckBotL[0],neckBotL[1], baseTopL[0],baseTopL[1]);
  addSeg(baseTopR[0],baseTopR[1], baseBotR[0],baseBotR[1]);
  addSeg(baseTopL[0],baseTopL[1], baseBotL[0],baseBotL[1]);
  addSeg(baseBotL[0],baseBotL[1], TIP[0],TIP[1]);
  addSeg(baseBotR[0],baseBotR[1], TIP[0],TIP[1]);
  /* Thread rings */
  const THREADS=5;
  for(let t=1;t<=THREADS;t++){
    const trY = baseTopR[1] + (baseBotR[1]-baseTopR[1]) * (t/(THREADS+1));
    addSeg(tx(CX-BW),trY, tx(CX+BW),trY); // baseTopR/baseBotR already scaled, so trY is already in scaled space
  }
  /* Filament */
  const leadY0=NY0+0.05, leadY1=0.14;
  addSeg(tx(CX-0.10),ty(leadY0), tx(CX-0.10),ty(leadY1));
  addSeg(tx(CX+0.10),ty(leadY0), tx(CX+0.10),ty(leadY1));
  const COILS=10, COILW=0.16, coilY1=GY+0.30;
  let prevX=tx(CX-0.10), prevY=ty(leadY1);
  for(let k=1;k<=COILS;k++){
    const cx2 = tx(CX + (k%2===0 ? COILW : -COILW));
    const cy2 = ty(leadY1 + (coilY1-leadY1) * (k/COILS));
    addSeg(prevX,prevY, cx2,cy2);
    prevX=cx2; prevY=cy2;
  }

  const klg=new THREE.BufferGeometry();
  klg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));

  const klm=new THREE.ShaderMaterial({
    uniforms:{uKing:mat.uniforms.uKingProg, uPyramidDissolve:mat.uniforms.uPyramidDissolve},
    vertexShader:`uniform float uKing;uniform float uPyramidDissolve;varying float vK;varying float vPD;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);vK=uKing;vPD=uPyramidDissolve;}`,
    fragmentShader:`varying float vK;varying float vPD;void main(){float fadeIn=smoothstep(0.35,0.75,vK);float fadeOut=1.0-smoothstep(0.0,0.5,vPD);gl_FragColor=vec4(0.48,0.25,0.89,fadeIn*fadeIn*0.22*fadeOut);}`,
    blending:THREE.AdditiveBlending,depthWrite:false,transparent:true
  });

  scene.add(new THREE.LineSegments(klg,klm));
})();

/* ── BUTTERFLY LINES — wing outlines, body, antennae, veins, neural web ── */
(function buildEarthEdges(){
  /* Ace card wireframe — world coords, matching particle generator exactly */
  const CX=SHAPE_CX, W=1.28, H=1.80, RND=0.36;
  const SCALE=1.20*MOBILE_SVC_SCALE; // must match generateEarthPositions's SCALE
  function tx(x){ return CX+(x-CX)*SCALE; }
  function ty(y){ return y*SCALE; }
  const v=[];

  /* Rounded-rect wireframe helper (world coords) */
  function addRR(cx,cy,hw,hh,r,segs){
    const ew=2*(hw-r),eh=2*(hh-r),arc=Math.PI/2*r,perim=2*ew+2*eh+4*arc;
    const pts=[];
    for(let i=0;i<=segs;i++){
      let s=i/segs*perim, px, py;
      if(s<ew){                   px=cx-(hw-r)+s; py=cy+hh; }
      else if((s-=ew)<arc){  const a=Math.PI/2*(1-s/arc); px=cx+(hw-r)+Math.cos(a)*r; py=cy+(hh-r)+Math.sin(a)*r; }
      else if((s-=arc)<eh){       px=cx+hw; py=cy+(hh-r)-s; }
      else if((s-=eh)<arc){  const a=-s/arc*Math.PI/2; px=cx+(hw-r)+Math.cos(a)*r; py=cy-(hh-r)+Math.sin(a)*r; }
      else if((s-=arc)<ew){       px=cx+(hw-r)-s; py=cy-hh; }
      else if((s-=ew)<arc){  const a=-Math.PI/2-s/arc*Math.PI/2; px=cx-(hw-r)+Math.cos(a)*r; py=cy-(hh-r)+Math.sin(a)*r; }
      else if((s-=arc)<eh){       px=cx-hw; py=cy-(hh-r)+s; }
      else {                 const a=Math.PI-(s-eh)/arc*Math.PI/2; px=cx-(hw-r)+Math.cos(a)*r; py=cy+(hh-r)+Math.sin(a)*r; }
      pts.push([px,py]);
    }
    for(let i=0;i<segs;i++) v.push(pts[i][0],pts[i][1],0, pts[i+1][0],pts[i+1][1],0);
  }

  /* Cubic bezier wireframe helper (world coords) */
  function addBW(P0,P1,P2,P3,n){
    function ev(t){const u=1-t;return[u*u*u*P0[0]+3*u*u*t*P1[0]+3*u*t*t*P2[0]+t*t*t*P3[0],u*u*u*P0[1]+3*u*u*t*P1[1]+3*u*t*t*P2[1]+t*t*t*P3[1]];}
    for(let i=0;i<n;i++){const[x0,y0]=ev(i/n),[x1,y1]=ev((i+1)/n);v.push(x0,y0,0,x1,y1,0);}
  }
  function addSW(P0,P1){v.push(P0[0],P0[1],0,P1[0],P1[1],0);}

  /* Card border */
  addRR(CX,0,W*SCALE,H*SCALE,RND*SCALE,80);

  /* Diamond wireframe — matches particle generator exactly */
  const dT=[tx(CX),      ty(1.05)], dR=[tx(CX+0.65), ty(0.0)];
  const dB=[tx(CX),     ty(-1.05)], dL=[tx(CX-0.65), ty(0.0)];
  addSW(dT,dR); addSW(dR,dB); addSW(dB,dL); addSW(dL,dT);

  /* Corner "A" indicators — small cross marks */
  addSW([tx(CX-1.10),ty(1.58)],[tx(CX-0.84),ty(1.44)]);
  addSW([tx(CX+0.84),ty(-1.44)],[tx(CX+1.10),ty(-1.58)]);

  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));
  const m=new THREE.ShaderMaterial({
    uniforms:{uCube:mat.uniforms.uCubeProg,uMon:mat.uniforms.uMonitorProg},
    vertexShader:`uniform float uCube;uniform float uMon;varying float vC;varying float vM;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);vC=uCube;vM=uMon;}`,
    fragmentShader:`varying float vC;varying float vM;void main(){float f=smoothstep(0.52,0.78,vC)*(1.0-smoothstep(0.85,1.0,vC));float fo=1.0-smoothstep(0.0,0.45,vM);gl_FragColor=vec4(0.57,0.36,0.98,f*f*0.40*fo);}`,
    blending:THREE.AdditiveBlending,depthWrite:false,transparent:true
  });
  scene.add(new THREE.LineSegments(g,m));

  /* Proximity neural web — connects nearby continental particles */
  const CA=window._CUBE_ACTIVE||9000;
  const SAMP=Math.min(CA,3500);
  const MAXD2=0.17*0.17;
  const MAXC=3;
  const step2=Math.max(1,Math.floor(CA/SAMP));
  const vNeural=[];
  for(let i=0;i<SAMP;i++){
    const ai=i*step2;
    const ax=CUBE_POS[ai*3],ay=CUBE_POS[ai*3+1],az=CUBE_POS[ai*3+2];
    let c=0;
    for(let j=i+1;j<SAMP&&c<MAXC;j++){
      const bi=j*step2;
      const dx=CUBE_POS[bi*3]-ax,dy=CUBE_POS[bi*3+1]-ay,dz=CUBE_POS[bi*3+2]-az;
      if(dx*dx+dy*dy+dz*dz<MAXD2){
        vNeural.push(ax,ay,az,CUBE_POS[bi*3],CUBE_POS[bi*3+1],CUBE_POS[bi*3+2]);
        c++;
      }
    }
  }
  if(vNeural.length){
    const gN=new THREE.BufferGeometry();
    gN.setAttribute('position',new THREE.BufferAttribute(new Float32Array(vNeural),3));
    const mN=new THREE.ShaderMaterial({
      uniforms:{uCube:mat.uniforms.uCubeProg,uMon:mat.uniforms.uMonitorProg},
      vertexShader:`uniform float uCube;uniform float uMon;varying float vC;varying float vM;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);vC=uCube;vM=uMon;}`,
      fragmentShader:`varying float vC;varying float vM;void main(){float f=smoothstep(0.52,0.78,vC)*(1.0-smoothstep(0.85,1.0,vC));float fo=1.0-smoothstep(0.0,0.45,vM);gl_FragColor=vec4(0.48,0.25,0.89,f*f*0.18*fo);}`,
      blending:THREE.AdditiveBlending,depthWrite:false,transparent:true
    });
    scene.add(new THREE.LineSegments(gN,mN));
  }
})();

/* ── RUBIK'S CUBE EDGES ────────────────────────────────────────────────
   Same segment layout as the particle generator above (kept as a separate
   copy rather than a shared function, matching how every other shape here
   carries its own edge-builder — see the MOBILE_SVC_SCALE comment near the
   top of this file for why: the edges are static GPU geometry, not derived
   from the particle arrays, so there's no single source to share instead). */
(function buildRubiksCubeEdges(){
  const CX = SHAPE_CX;
  const SC = 1.27 * MOBILE_SVC_SCALE; // must match particle generator

  const RY = 0.46, RX = 0.34, RZ = 0.14;
  const CRY = Math.cos(RY), SRY = Math.sin(RY);
  const CRX = Math.cos(RX), SRX = Math.sin(RX);
  const CRZ = Math.cos(RZ), SRZ = Math.sin(RZ);

  function xform(lx, ly, lz){
    const x0 = lx*CRZ - ly*SRZ, y0 = lx*SRZ + ly*CRZ, z0 = lz;
    const x1 = x0*CRY + z0*SRY, z1 = -x0*SRY + z0*CRY;
    const y2 = y0*CRX - z1*SRX, z2 = y0*SRX + z1*CRX;
    return [CX + x1*SC, y2*SC, z2*SC];
  }

  const THIRD = 1/3;
  function rotY(x, y, z, ang){
    if(!ang) return [x, y, z];
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x*c + z*s, y, -x*s + z*c];
  }

  function layerSegments(yMin, yMax, ang, innerYs, faceGridAtMin, faceGridAtMax){
    const segs = [];
    const add = (a, b) => segs.push([rotY(a[0],a[1],a[2],ang), rotY(b[0],b[1],b[2],ang)]);
    for(const x of [-1,1]) for(const z of [-1,1]) add([x,yMin,z],[x,yMax,z]);
    for(const y of [yMin, yMax, ...innerYs]){
      add([-1,y,-1],[1,y,-1]); add([1,y,-1],[1,y,1]);
      add([1,y,1],[-1,y,1]);   add([-1,y,1],[-1,y,-1]);
    }
    for(const g of [-THIRD, THIRD]){
      add([1,yMin,g],[1,yMax,g]);   add([-1,yMin,g],[-1,yMax,g]);
      add([g,yMin,1],[g,yMax,1]);   add([g,yMin,-1],[g,yMax,-1]);
    }
    function faceGrid(y){
      for(const g of [-THIRD, THIRD]){
        add([g,y,-1],[g,y,1]); add([-1,y,g],[1,y,g]);
      }
    }
    if(faceGridAtMin) faceGrid(yMin);
    if(faceGridAtMax) faceGrid(yMax);
    return segs;
  }

  // Baked at rest (no twist) — the top layer's live twist is applied in the
  // vertex shader instead, same as the particle generator. Unlike the dense
  // particle geometry, this line overlay only has two attributes (position +
  // aTop), nowhere near the GPU attribute budget, so top-layer membership can
  // just be an exact per-vertex flag instead of inferred from position — a
  // position-based test is ambiguous exactly at the y=1/3 seam (see the
  // particle generator's place() comment), which would shear a corner post's
  // rigid line into a diagonal once the twist animates.
  const allSegs = layerSegments(-1, THIRD, 0, [-THIRD], true, false).map(s => [s, false])
    .concat(layerSegments(THIRD, 1, 0, [], false, true).map(s => [s, true]));

  const verts = [];
  const topFlags = [];
  for(const [[a,b], top] of allSegs){
    const [wx1,wy1,wz1] = xform(a[0],a[1],a[2]);
    const [wx2,wy2,wz2] = xform(b[0],b[1],b[2]);
    verts.push(wx1,wy1,wz1, wx2,wy2,wz2);
    topFlags.push(top ? 1.0 : 0.0, top ? 1.0 : 0.0);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  g.setAttribute('aTop', new THREE.BufferAttribute(new Float32Array(topFlags), 1));
  const m = new THREE.ShaderMaterial({
    uniforms:{uMonitor:mat.uniforms.uMonitorProg,uRkt:mat.uniforms.uRocketProg,uTime:mat.uniforms.uTime},
    vertexShader:`
      attribute float aTop;
      uniform float uMonitor;uniform float uRkt;uniform float uTime;
      varying float vM;varying float vR;
      vec3 cubeTwist(vec3 p, float ang){
        if(ang == 0.0) return p;
        vec3 center = vec3(${SHAPE_CX_GLSL}, 0.0, 0.0);
        vec3 axis = ${CUBE_TWIST_AXIS_GLSL};
        vec3 rel = p - center;
        float c = cos(ang), s = sin(ang);
        return center + rel*c + cross(axis, rel)*s + axis*dot(axis, rel)*(1.0-c);
      }
      void main(){
        float twistAng = 0.349066 * (1.0 + sin(uTime * 0.2)) * aTop;
        vec3 p = cubeTwist(position, twistAng);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
        vM=uMonitor;vR=uRkt;
      }`,
    fragmentShader:`varying float vM;varying float vR;void main(){float f=smoothstep(0.52,0.82,vM);float fo=1.0-smoothstep(0.0,0.45,vR);gl_FragColor=vec4(0.57,0.36,0.98,f*f*0.40*fo);}`,
    blending:THREE.AdditiveBlending,depthWrite:false,transparent:true
  });
  scene.add(new THREE.LineSegments(g,m));
})();

/* ── GROWTH CHART LINES — bars, floor, curved arrow ── */
(function buildRocketEdges(){
  const CX=SHAPE_CX_MIRROR; // Rocket/growth chart (Marketing) — mirrored to the right
  const YFLOOR=-1.55, BW=0.28;
  const B1X=CX-1.05, B2X=CX+0.05, B3X=CX+1.10;
  const B1T=-0.42, B2T=0.15, B3T=0.72;
  const CP0X=CX-1.35,CP0Y=YFLOOR+0.40;
  const CP1X=CX+0.55,CP1Y=YFLOOR+0.50;
  const CP2X=CX+1.30,CP2Y=0.30;
  const CP3X=CX+1.52,CP3Y=1.62;
  const AW1X=CX+1.70,AW1Y=1.24;
  const AW2X=CX+1.23,AW2Y=1.32;
  // same transform as particle generator: centered at CX+0.135, y centered at 0.035
  const S=(3.60/3.17)*1.20*MOBILE_SVC_SCALE, XC=CX+0.135, YC=0.035;
  function tx(x){ return CX+(x-XC)*S; }
  function ty(y){ return (y-YC)*S; }

  const verts=[];
  function seg(x1,y1,x2,y2){ verts.push(tx(x1),ty(y1),0,tx(x2),ty(y2),0); }

  /* Floor baseline */
  seg(B1X-BW-0.10,YFLOOR, B3X+BW+0.10,YFLOOR);
  /* Bar 1 */
  seg(B1X-BW,YFLOOR,B1X-BW,B1T); seg(B1X+BW,YFLOOR,B1X+BW,B1T); seg(B1X-BW,B1T,B1X+BW,B1T);
  /* Bar 2 */
  seg(B2X-BW,YFLOOR,B2X-BW,B2T); seg(B2X+BW,YFLOOR,B2X+BW,B2T); seg(B2X-BW,B2T,B2X+BW,B2T);
  /* Bar 3 */
  seg(B3X-BW,YFLOOR,B3X-BW,B3T); seg(B3X+BW,YFLOOR,B3X+BW,B3T); seg(B3X-BW,B3T,B3X+BW,B3T);
  /* Cubic bezier arrow — 28 polyline segments */
  for(let i=0;i<28;i++){
    const t0=i/28,t1=(i+1)/28;
    const u0=1-t0,u1=1-t1;
    const x0=u0*u0*u0*CP0X+3*u0*u0*t0*CP1X+3*u0*t0*t0*CP2X+t0*t0*t0*CP3X;
    const y0=u0*u0*u0*CP0Y+3*u0*u0*t0*CP1Y+3*u0*t0*t0*CP2Y+t0*t0*t0*CP3Y;
    const x1=u1*u1*u1*CP0X+3*u1*u1*t1*CP1X+3*u1*t1*t1*CP2X+t1*t1*t1*CP3X;
    const y1=u1*u1*u1*CP0Y+3*u1*u1*t1*CP1Y+3*u1*t1*t1*CP2Y+t1*t1*t1*CP3Y;
    verts.push(tx(x0),ty(y0),0, tx(x1),ty(y1),0);
  }
  /* Arrowhead wings */
  seg(CP3X,CP3Y,AW1X,AW1Y); seg(CP3X,CP3Y,AW2X,AW2Y);

  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(verts),3));
  const m=new THREE.ShaderMaterial({
    uniforms:{uRocket:mat.uniforms.uRocketProg, uRkt2:mat.uniforms.uRocket2Prog},
    vertexShader:`uniform float uRocket;uniform float uRkt2;varying float vR;varying float vR2;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);vR=uRocket;vR2=uRkt2;}`,
    fragmentShader:`varying float vR;varying float vR2;void main(){float f=smoothstep(0.52,0.82,vR);float fo=1.0-smoothstep(0.0,0.45,vR2);gl_FragColor=vec4(1.00,1.00,1.00,f*f*0.32*fo);}`,
    blending:THREE.AdditiveBlending,depthWrite:false,transparent:true
  });
  scene.add(new THREE.LineSegments(g,m));
})();


/* ── AI SPARKLE EDGES (phase 6) ───────────────────────────────────── */
(function buildAISparkleEdges(){
  const CX=SHAPE_CX;
  const S=2.20*MOBILE_SVC_SCALE; // must match aiSparklePos's scale-up in the vertex shader
  const N=0.55, R_MAIN=1.00, ACC_RATIO=0.25, ACC_Z=0.30*R_MAIN;
  const OFF_A=[0.67*R_MAIN,  0.75*R_MAIN];
  const OFF_B=[0.67*R_MAIN, -0.75*R_MAIN];
  function tx(x){ return CX + x*S; }  // matches aiSparklePos: final = CX + rawLocalX*S
  function ty(y){ return y*S; }
  function tz(z){ return z*S; }
  const v=[];
  function seg3(a,b){ v.push(a[0],a[1],a[2], b[0],b[1],b[2]); }

  /* Superellipse boundary — same r(theta) as sparkleEdge() in the vertex
     shader — traced as a closed loop so the crisp line sits exactly on
     the silhouette the particles fill. */
  function edgeR(theta){
    const c=Math.pow(Math.abs(Math.cos(theta)),N);
    const s=Math.pow(Math.abs(Math.sin(theta)),N);
    return Math.pow(c+s, -1/N);
  }
  function sparkleLoop(cx,cy,R,z){
    const SEGS=64;
    let prev=null;
    for(let i=0;i<=SEGS;i++){
      const t=(i/SEGS)*Math.PI*2;
      const r=edgeR(t)*R;
      const p=[tx(cx+Math.cos(t)*r), ty(cy+Math.sin(t)*r), tz(z)];
      if(prev) seg3(prev,p);
      prev=p;
    }
  }

  sparkleLoop(0, 0, R_MAIN, 0);
  sparkleLoop(OFF_A[0], OFF_A[1], R_MAIN*ACC_RATIO, ACC_Z);
  sparkleLoop(OFF_B[0], OFF_B[1], R_MAIN*ACC_RATIO, ACC_Z);

  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));
  const m=new THREE.ShaderMaterial({
    uniforms:{uAIC:mat.uniforms.uRocket2Prog},
    vertexShader:`uniform float uAIC;varying float vA;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);vA=uAIC;}`,
    fragmentShader:`varying float vA;void main(){float f=smoothstep(0.52,0.82,vA);gl_FragColor=vec4(0.35,0.12,0.80,f*f*0.42);}`,
    blending:THREE.AdditiveBlending,depthWrite:false,transparent:true
  });
  scene.add(new THREE.LineSegments(g,m));
})();


/* ── SCROLL TRACKING ─────────────────────────────────────────────── */
let scrollRaw  = 0;
let scrollSm1  = 0;   // phase-1: brain → scatter
let scrollSm2  = 0;   // phase-2: scatter → pyramid
let scrollSm3  = 0;   // phase-3: pyramid → cube
let scrollSm4  = 0;   // phase-4: cube → monitor
let scrollSm5  = 0;   // phase-5: monitor → rocket
let scrollSm6  = 0;   // phase-6: rocket section duplicate

/* Anchor to #scroll-space's own extent, not the full document — sections added after it (e.g.
   Built for Impact) must not dilute the WebGL scroll-jack timing. Shared by the scroll listener
   and tick() below (both used to compute this separately). */
const scrollSpaceEl = document.getElementById('scroll-space');
function getMaxScroll(){
  return scrollSpaceEl
    ? scrollSpaceEl.offsetTop + scrollSpaceEl.offsetHeight - window.innerHeight
    : document.documentElement.scrollHeight - window.innerHeight;
}

/* sr fraction where the hand-off to Impact triggers. raw6 (below) itself saturates to 1.0 at
   0.9613 (its 0.8548 offset + 0.1065 width) — but scrollSm6, the EASED version of raw6 that
   everything actually renders from, always lags a little behind its target (it eases in per
   frame, never snaps). Triggering the instant raw6 saturates, with zero margin, meant the
   hand-off could fire before scrollSm6 — and so the sparkle's own formation and its copy's
   fade-in, both driven by scrollSm6 — had actually finished catching up: Service 05 would
   visibly cut away mid-formation, reading as an abrupt skip straight to empty space. The ~60vh
   gap between 0.9613 and this value is real, deterministic scroll distance (not a reaction to
   scrollSm6 itself, which is what caused the old overlap/skip bugs — see scrollAwayify below)
   that gives scrollSm6 room to genuinely finish before anything moves. */
const AI_SYSTEMS_DONE_SR = 0.993;

/* Un-pins an always-fixed element the instant the WebGL journey ends, so it scrolls away with
   the page instead of sitting frozen in place — see .js-scroll-away above. Anchor is computed,
   not measured: both canvas and aiSystemsCopyEl are `position:fixed;inset:0`, so their
   pre-transform box is always exactly the full viewport (top 0, height innerHeight) by
   definition — using window.scrollY/innerHeight directly gives that exactly. This used to read
   getBoundingClientRect() instead, which includes the canvas's live breathing transform
   (transform:scale, animating continuously on a 9s loop) — meaning every time a visitor
   scrolled back and forth across the threshold, each re-anchor landed a few px off from the
   last one depending on where in that 9s cycle it happened to fire, so the "cleared" amount at
   any later scroll position kept shifting instead of being reproducible. */
function scrollAwayify(el, measure){
  if(!el || el.classList.contains('js-scroll-away')) return;
  if (measure) {
    /* aiSystemsCopyEl only: unlike canvas (always inset:0, full-viewport, top-aligned by
       definition), this element's mobile layout (<900px) pins it to the viewport BOTTOM at
       52vh tall (see .strategy-copy's own media query), not top:0/full-height. Anchoring it
       at window.scrollY with a forced full-viewport height — correct for desktop — made it
       snap up to the top of the screen and grow past its intended height the instant it
       un-pinned on mobile, overlapping the header and whatever content came next. Measuring
       its actual current box instead works for both layouts. Safe to measure (unlike canvas)
       because this element has no continuous transform/animation of its own to be caught
       mid-cycle by. */
    const r = el.getBoundingClientRect();
    el.style.top = (window.scrollY + r.top) + 'px';
    el.style.setProperty('height', r.height + 'px', 'important');
  } else {
    el.style.top = window.scrollY + 'px';
    /* canvas carries height:100%!important in its base rule (so it always fills the viewport
       while fixed) — a plain inline height would lose to that !important, so it has to be set
       as !important too via setProperty to actually take effect once absolute. */
    el.style.setProperty('height', window.innerHeight + 'px', 'important');
  }
  el.classList.add('js-scroll-away');
  el.style.opacity = '1'; // fully settled by now (see AI_SYSTEMS_DONE_SR) — snap to certain, not eased/live
}
function unScrollAwayify(el){
  if(!el || !el.classList.contains('js-scroll-away')) return;
  el.classList.remove('js-scroll-away');
  el.style.top = '';
  el.style.height = '';
  el.style.opacity = ''; // hand back to tick()'s live per-frame opacity while still in the journey
}

window.addEventListener('scroll', () => {
  const maxScroll = getMaxScroll();
  /* Guard: ignore events before layout is complete (maxScroll near 0 = race condition) */
  if(maxScroll < 100) return;
  scrollRaw = Math.min(1.0, window.scrollY / maxScroll);
}, { passive: true });

/* Always start at top — undo any browser scroll restoration */
window.scrollTo(0, 0);
scrollRaw = 0;

/* ── ANIMATION LOOP ──────────────────────────────────────────────── */
const WAIT = 0.3;
const CONV = 2.0;
let   t0     = null;
let   lastTs = null;
/* Every scrollSmN below eases toward its target with `+= (target - current) * factor`,
   a fixed fraction *per tick() call* — calibrated assuming ~60fps, so it converges in
   roughly a second at that rate. But it has no notion of how much real time actually
   passed between calls: if the browser throttles requestAnimationFrame (backgrounded
   tab, low-power mode, or just a stretch of idle frames with no scroll/input to justify
   repainting — which is exactly what happens when a visitor stops scrolling to read a
   section's copy), each sparse call still only closes 6% of the remaining gap, so the
   shape can sit visibly mid-transition — particles scattered, not yet "inside" the next
   shape — for however long the throttling lasts, even though the copy panel's own
   opacity (which saturates once, not continuously) already reads as fully loaded. This
   converts a frame-based factor into a time-based one: at exactly 60fps (dt≈1/60s) it's
   identical to the old fixed factor, but at a lower real frame rate it correctly closes
   more of the gap per call instead of stalling at the same 6%. */
function timeLerpFactor(perFrameFactor, dtSeconds){
  return 1 - Math.pow(1 - perFrameFactor, dtSeconds * 60);
}

/* One-shot "wow moment": brain-wide synchronized pulse, ~2.6s after load */
const WOW_START = 2.6;
const WOW_DUR   = 1.6;
let   wowFired  = false;

const aboutCopyEl       = document.getElementById('aboutCopy');
const strategyCopyEl    = document.getElementById('strategyCopy');
const designCopyEl      = document.getElementById('designCopy');
const developmentCopyEl = document.getElementById('developmentCopy');
const marketingCopyEl   = document.getElementById('marketingCopy');
const aiSystemsCopyEl   = document.getElementById('aiSystemsCopy');

function tick(ts){
  requestAnimationFrame(tick);
  if(!t0) t0 = ts;
  if(!lastTs) lastTs = ts;
  /* Capped at 0.25s — a real gap that big only happens after the tab was fully
     backgrounded/throttled for a while, and letting the lerp "catch up" for the actual
     full gap would make the shape visibly snap into place instead of easing, once frames
     resume. Capping it just means the catch-up itself takes a few extra frames post-throttle
     instead of one instant jump — still far better than staying stuck indefinitely. */
  const dt = Math.min(0.25, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;
  const elapsed  = (ts - t0) / 1000;
  const progress = elapsed < WAIT
    ? 0.0
    : Math.min(1.0, (elapsed - WAIT) / CONV);

  const sr   = Math.max(0.0, Math.min(1.0, scrollRaw));  /* safety clamp */
  /* Each phase keeps roughly its original formation width (how long a shape takes to
     assemble) — what changed is the gap between phases, widened from ~0.04 to ~0.06 of
     the (now longer) journey so a fast scroll can't skip past a shape+copy before it's
     fully shown. These six breakpoints are rescaled by ×1.054 versus their original values
     (which summed to a 0.912 fraction of #scroll-space, leaving 0.088 — about 1.5 viewport
     heights — of genuinely empty scroll after AI Systems finished forming and before Impact's
     hand-off fade could even begin). #scroll-space's own height was shrunk to match (see its
     definition), so every phase still completes at the same absolute scroll position as
     before — only that dead tail shrinks, down to ~0.04 of the new, shorter total. */
  const raw1 = Math.min(1.0, sr / 0.1065);
  const raw2 = Math.max(0.0, Math.min(1.0, (sr - 0.1729) / 0.1065));
  const raw3 = Math.max(0.0, Math.min(1.0, (sr - 0.3447) / 0.1075));
  const raw4 = Math.max(0.0, Math.min(1.0, (sr - 0.5175) / 0.0991));
  const raw5 = Math.max(0.0, Math.min(1.0, (sr - 0.6819) / 0.1065));
  const raw6 = Math.max(0.0, Math.min(1.0, (sr - 0.8548) / 0.1065));

  scrollSm1 += (raw1 - scrollSm1) * timeLerpFactor(0.045, dt);
  scrollSm2 += (raw2 - scrollSm2) * timeLerpFactor(0.045, dt);
  scrollSm3 += (raw3 - scrollSm3) * timeLerpFactor(0.065, dt);
  scrollSm4 += (raw4 - scrollSm4) * timeLerpFactor(0.060, dt);
  scrollSm5 += (raw5 - scrollSm5) * timeLerpFactor(0.060, dt);
  scrollSm6 += (raw6 - scrollSm6) * timeLerpFactor(0.060, dt);

  /* See MOBILE_SVC_Y_SHIFT above: ramps in across the brain's own scatter phase (scrollSm1)
     so it's fully applied by the time any service shape forms, without moving the hero brain
     itself off its original framing. */
  camera.position.y = -MOBILE_SVC_Y_SHIFT * scrollSm1;

  mat.uniforms.uTime.value             = elapsed;
  mat.uniforms.uProgress.value         = progress;
  mat.uniforms.uScroll.value           = scrollSm1;
  mat.uniforms.uCubeProg.value         = scrollSm2;   /* ace card — phase 2 */
  mat.uniforms.uKingProg.value         = scrollSm3;   /* pyramid  — phase 3 */
  mat.uniforms.uPyramidDissolve.value  = scrollSm4;   /* pyramid wireframe fades with monitor */
  mat.uniforms.uMonitorProg.value      = scrollSm4;
  mat.uniforms.uRocketProg.value       = scrollSm5;
  mat.uniforms.uRocket2Prog.value      = scrollSm6;

  /* Un-pin the canvas + AI Systems copy from fixed to absolute (scrollAwayify) the instant
     scroll position actually passes where phase 6 finishes forming — a fixed, deterministic
     scroll position (see AI_SYSTEMS_DONE_SR above), not a reaction to scrollSm6 (the eased
     phase-6 progress) crossing some threshold. Reversed automatically once scrolled back above
     this point, so the WebGL journey still works correctly on a return trip. */
  const maxScrollNow = getMaxScroll();
  const isPastAiSystems = maxScrollNow > 100 && window.scrollY >= maxScrollNow * AI_SYSTEMS_DONE_SR;
  if (isPastAiSystems) {
    scrollAwayify(canvas);
    scrollAwayify(aiSystemsCopyEl, true);
    /* Mobile only: below 900px the AI Systems copy panel is a bottom-pinned, full-width ~52vh
       block instead of desktop's compact side column, so letting it scroll away at full
       opacity (desktop's approach — see .js-scroll-away's comment) needs ~849px of further
       scroll before its bottom edge clears the viewport (measured in .impact-section's own
       mobile media query comment) — nearly a full extra screen of blank scrolling with nothing
       visible, before Impact's heading can safely appear without the two overlapping as
       unreadable text. Fading it out over a much shorter distance here means it's already
       near-invisible well before that, so .impact-section's mobile margin-top can shrink way
       down without reintroducing that overlap. Desktop is untouched — its own clearance is
       already short enough that this isn't needed there. */
    if (window.innerWidth <= 900) {
      /* Fully faded within 8vh of un-pinning (was 35vh) — paired with .impact-section's
         mobile margin-top also dropping to 10vh (was 32vh), so the panel is already at
         opacity:0 before that margin runs out, same safety margin as before, just tighter. */
      const awayPx = window.scrollY - maxScrollNow * AI_SYSTEMS_DONE_SR;
      const fade = Math.max(0, 1 - awayPx / (window.innerHeight * 0.08));
      aiSystemsCopyEl.style.opacity = String(fade);
    }
  } else {
    unScrollAwayify(canvas);
    unScrollAwayify(aiSystemsCopyEl);
  }

  /* Wow moment: one traveling pulse sweeps the brain, then fades for good */
  const wp = Math.max(0, Math.min(1, (elapsed - WOW_START) / WOW_DUR));
  const pulseActive = elapsed > WOW_START && wp < 1;
  const pulseIntensity = pulseActive ? Math.sin(Math.PI * wp) : 0;
  mat.uniforms.uPulseProgress.value  = wp;
  mat.uniforms.uPulseIntensity.value = pulseIntensity;

  if (!wowFired && wp >= 0.75) {
    wowFired = true;
    document.querySelectorAll('.ai-card, .hero-btn').forEach(el => el.classList.add('pulse-received'));
    setTimeout(() => {
      document.querySelectorAll('.pulse-received').forEach(el => el.classList.remove('pulse-received'));
    }, 900);
  }

  /* Subtle cinematic camera drift/zoom as the visitor scrolls.

     The yaw/pitch drift is tied to `sr`, the *overall* scroll fraction across the whole
     journey (not reset per phase), so it keeps growing the further down the page you go —
     by the AI Systems phase (sr ~0.85-0.96) it's roughly 4x what Strategy sees (sr ~0.17-0.28).
     On desktop that reads as a gentle parallax next to the shape's own side-by-side text
     column. On mobile every service shape is meant to sit dead-center over its full-width
     copy panel (see MOBILE_SVC_Y_SHIFT above) — the same angle there turns into a much
     bigger sideways shift in world units too, since BASE_CAMERA_Z is pulled back up to 14
     (vs desktop's fixed 10) for narrow aspect ratios, and a rotation swings a farther-back
     camera's view across more distance at the shape's plane. Compounding through the later
     phases, that's what reads as Development/Marketing/AI Systems drifting off to one side
     while Strategy/Design still look centered. Desktop (w >= 900) keeps the original drift;
     below that it's switched off so every phase stays centered on its panel. */
  const DRIFT = innerWidth >= 900 ? 1 : 0;
  camera.position.z  = BASE_CAMERA_Z - sr * 0.3;
  camera.rotation.y  = sr * 0.0436 * DRIFT;
  camera.rotation.x  = -sr * 0.021 * DRIFT;

  /* Bloom */
  const brainBloom   = 0.25 + Math.sin(progress * Math.PI) * 0.95;
  const cubeGlow     = 0.30 + scrollSm2 * 0.70;  /* ace card — phase 2 */
  const pyramidGlow  = 0.30 + scrollSm3 * 0.65;  /* pyramid  — phase 3 */
  const monitorGlow  = 0.35 + scrollSm4 * 0.65;
  const rocketGlow   = 0.35 + scrollSm5 * 0.70;
  const SPK_GLOW     = 0.15;  // tuned sparkle glow amount — base bloom for the AI sparkle phase
  const rocket2Glow  = SPK_GLOW + scrollSm6 * 0.70;

  /* About copy: fade in as the brain fully scatters/"explodes" (stage3, scrollSm1 0.66-1.0),
     hold through the dead zone, fade out as the strategy card starts forming (scrollSm2) */
  const aboutIn  = Math.max(0, Math.min(1, (scrollSm1 - 0.66) / 0.34));
  const aboutOut = 1 - Math.max(0, Math.min(1, scrollSm2 / 0.35));
  const aboutOpacity = Math.min(aboutIn, aboutOut);
  aboutCopyEl.style.opacity = aboutOpacity;
  aboutCopyEl.style.pointerEvents = aboutOpacity > 0.05 ? 'auto' : 'none';

  /* Strategy copy: fade in only once the ace card has finished forming
     (scrollSm2 near 1.0), fade out as it dissolves into the next phase
     (scrollSm3, pyramid forming) */
  const stratIn  = Math.max(0, Math.min(1, (scrollSm2 - 0.85) / 0.15));
  const stratOut = 1 - Math.max(0, Math.min(1, scrollSm3 / 0.4));
  const stratOpacity = Math.min(stratIn, stratOut);
  strategyCopyEl.style.opacity = stratOpacity;
  strategyCopyEl.style.pointerEvents = stratOpacity > 0.05 ? 'auto' : 'none';

  /* Design copy: fade in as the bulb finishes forming, fade out as the Rubik's cube starts */
  const designIn  = Math.max(0, Math.min(1, (scrollSm3 - 0.85) / 0.15));
  const designOut = 1 - Math.max(0, Math.min(1, scrollSm4 / 0.4));
  const designOpacity = Math.min(designIn, designOut);
  designCopyEl.style.opacity = designOpacity;
  designCopyEl.style.pointerEvents = designOpacity > 0.05 ? 'auto' : 'none';

  /* Development copy: fade in as the Rubik's cube finishes forming, fade out as the growth chart starts */
  const developmentIn  = Math.max(0, Math.min(1, (scrollSm4 - 0.85) / 0.15));
  const developmentOut = 1 - Math.max(0, Math.min(1, scrollSm5 / 0.4));
  const developmentOpacity = Math.min(developmentIn, developmentOut);
  developmentCopyEl.style.opacity = developmentOpacity;
  developmentCopyEl.style.pointerEvents = developmentOpacity > 0.05 ? 'auto' : 'none';

  /* Marketing copy: fade in as the growth chart finishes forming, fade out as the AI sparkle starts */
  const marketingIn  = Math.max(0, Math.min(1, (scrollSm5 - 0.85) / 0.15));
  const marketingOut = 1 - Math.max(0, Math.min(1, scrollSm6 / 0.4));
  const marketingOpacity = Math.min(marketingIn, marketingOut);
  marketingCopyEl.style.opacity = marketingOpacity;
  marketingCopyEl.style.pointerEvents = marketingOpacity > 0.05 ? 'auto' : 'none';

  /* AI Systems copy: fade in as the sparkle finishes forming. Only driven live here while still
     within the WebGL journey (!isPastAiSystems, set above) — once scrollAwayify has taken over
     it snaps opacity to a certain 1 instead, so this stops fighting that every frame (which is
     what let the copy/canvas snap back to a half-faded opacity if the visitor scrolled up even
     slightly while already past AI Systems, overlapping Impact). */
  if (!isPastAiSystems) {
    const aiSystemsOpacity = Math.max(0, Math.min(1, (scrollSm6 - 0.85) / 0.15));
    aiSystemsCopyEl.style.opacity = aiSystemsOpacity;
    aiSystemsCopyEl.style.pointerEvents = aiSystemsOpacity > 0.05 ? 'auto' : 'none';
  }

  bloom.strength = brainBloom  * (1.0 - scrollSm1 * 0.55) * (1.0 - scrollSm2)
                 + cubeGlow    * scrollSm2 * (1.0 - scrollSm3)
                 + pyramidGlow * scrollSm3  * (1.0 - scrollSm4)
                 + monitorGlow * scrollSm4  * (1.0 - scrollSm5)
                 + rocketGlow  * scrollSm5  * (1.0 - scrollSm6)
                 + rocket2Glow * scrollSm6
                 + pulseIntensity * 0.5;

  composer.render();
}

requestAnimationFrame(tick);

/* ── RESIZE ──────────────────────────────────────────────────────── */
window.addEventListener('resize', () => {
  const W = innerWidth, H = innerHeight;
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
  renderer.setSize(W, H);
  renderer.setPixelRatio(computeEffectiveDPR()); // re-tier if a resize/orientation change crossed the 768px cutoff
  composer.setSize(W, H);
  mat.uniforms.uDPR.value = computeEffectiveDPR();
  const bloomScale = W <= 768 ? 0.65 : 1; // keep in sync with BLOOM_RES_SCALE's initial value above
  bloom.resolution.set(W * bloomScale, H * bloomScale);
});
