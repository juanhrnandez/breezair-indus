'use client';

import { useEffect, useRef } from 'react';
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';

/**
 * Escena del hero: el principio físico del producto, dibujado.
 *
 * Miles de corrientes de aire entran calientes y desordenadas por la izquierda,
 * atraviesan un panel Chillcel® empapado y salen frías y laminares por la
 * derecha. No es decoración: es exactamente lo que hace un equipo Breezair, y
 * es lo que el visitante tiene que entender antes de leer una sola línea.
 *
 * Todo el movimiento se calcula en la GPU a partir del tiempo: no hay
 * simulación en la CPU ni buffers que se reescriban cada cuadro. El cursor
 * desvía el flujo y el scroll mete la cámara a través del panel.
 *
 * Se detiene cuando el hero sale de pantalla o la pestaña se oculta, y con
 * «reducir movimiento» se dibuja un único cuadro fijo.
 */

const FLOW_GLSL = /* glsl */ `
  uniform float uTime;
  uniform vec3  uMouse;
  uniform float uMouseForce;
  uniform float uPadX;
  uniform float uPadY;
  uniform vec2  uPadHalf;
  uniform float uSpan;
  uniform float uStart;
  uniform float uSpeed;

  // Trayectoria de una corriente: ancha y turbulenta antes del panel,
  // comprimida al cruzarlo y laminar después.
  vec3 flow(vec4 s, float x, float t) {
    float dx = x - uPadX;
    float reach = dx < 0.0 ? 5.5 : 7.0;
    float k = 1.0 - smoothstep(0.0, 1.0, clamp(abs(dx) / reach, 0.0, 1.0));
    vec2 spread = dx < 0.0 ? vec2(3.6, 3.4) : vec2(2.5, 2.3);
    spread = mix(spread, uPadHalf * 0.9, k * k);

    float hot  = 1.0 - smoothstep(-0.2, 0.7, dx);
    float turb = mix(0.07, 0.55, hot) * (1.0 - k * 0.85);
    float ph   = s.z * 6.2831;

    vec2 off;
    off.x = sin(x * 0.85 + t * 1.4 + ph) * 0.6 + sin(x * 2.1 - t * 2.3 + ph * 1.7) * 0.4;
    off.y = cos(x * 0.70 - t * 1.1 + ph * 1.3) * 0.6 + sin(x * 1.7 + t * 1.9 + ph * 0.5) * 0.4;

    vec3 p = vec3(x, uPadY + s.x * spread.x + off.x * turb, s.y * spread.y + off.y * turb);
    p.y += (1.0 - hot) * sin(x * 0.45 - t * 0.8 + s.x * 2.0) * 0.14;

    vec2 d = p.xy - uMouse.xy;
    float r2 = dot(d, d);
    p.xy += normalize(d + 0.0001) * uMouseForce * exp(-r2 * 0.75) * 0.95;
    return p;
  }

  float headX(vec4 s, float t) {
    return uStart + mod(s.z * uSpan + t * s.w * uSpeed, uSpan);
  }
`;

const COLOR_GLSL = /* glsl */ `
  uniform vec3 uHotA;
  uniform vec3 uHotB;
  uniform vec3 uCoolA;
  uniform vec3 uCoolB;

  vec3 airColor(vec4 s, float dx) {
    float cool = smoothstep(-0.1, 1.1, dx);
    vec3 hot  = mix(uHotA, uHotB, fract(s.z * 7.13));
    vec3 cold = mix(uCoolA, uCoolB, fract(s.x * 5.71 + 0.5));
    vec3 c = mix(hot, cold, cool);
    // Destello al cruzar el panel: el instante en que el agua se evapora
    c += vec3(0.55, 0.85, 1.0) * exp(-dx * dx * 6.0) * 0.9;
    return c;
  }

  float edgeFade(float x) {
    return smoothstep(uStart, uStart + 3.0, x) * (1.0 - smoothstep(uStart + uSpan - 4.0, uStart + uSpan, x));
  }
`;

const LINE_VERT = /* glsl */ `
  ${FLOW_GLSL}
  ${COLOR_GLSL}
  attribute vec4 aSeed;
  attribute float aTail;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float xh = headX(aSeed, uTime);
    float trail = 0.3 + aSeed.w * 0.35;
    float x = xh - aTail * trail;
    vec3 p = flow(aSeed, x, uTime - aTail * 0.06);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float dx = x - uPadX;
    vColor = airColor(aSeed, dx);
    float depth = smoothstep(-26.0, -6.0, mv.z);
    vAlpha = (1.0 - aTail) * edgeFade(x) * mix(0.95, 0.8, smoothstep(-0.1, 1.0, dx)) * depth;
  }
`;

const LINE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
  }
`;

const POINT_VERT = /* glsl */ `
  ${FLOW_GLSL}
  ${COLOR_GLSL}
  attribute vec4 aSeed;
  uniform float uSize;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float x = headX(aSeed, uTime);
    vec3 p = flow(aSeed, x, uTime);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float dx = x - uPadX;
    vColor = airColor(aSeed, dx);
    float flash = exp(-dx * dx * 5.0);
    gl_PointSize = uSize * (0.55 + fract(aSeed.x * 13.7) * 0.9) * (1.0 + flash * 1.4) * uPixelRatio * (10.0 / -mv.z);
    vAlpha = edgeFade(x) * smoothstep(-26.0, -6.0, mv.z) * mix(1.0, 0.95, smoothstep(-0.1, 1.0, dx));
  }
`;

const POINT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, vAlpha * a * a);
  }
`;

const PAD_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const PAD_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec2 uAspect;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  float gridLine(float v) {
    float f = fract(v);
    float d = min(f, 1.0 - f);
    return 1.0 - smoothstep(0.0, fwidth(v) * 1.4, d);
  }

  void main() {
    vec2 uv = vUv * uAspect;
    // Celdas cruzadas del Chillcel®: dos familias de canales a distinto ángulo
    float a = gridLine((uv.x + uv.y) * 9.0);
    float b = gridLine((uv.x - uv.y * 0.62) * 9.0);
    float flutes = max(a, b * 0.8);

    // Película de agua bajando por el panel
    float wet = 0.5 + 0.5 * sin(uv.y * 26.0 + uTime * 4.2 + sin(uv.x * 9.0) * 1.5);
    wet = pow(wet, 6.0);

    float fres = pow(1.0 - abs(dot(vNormal, vView)), 2.2);
    vec3 base = vec3(0.03, 0.12, 0.2);
    vec3 cyan = vec3(0.37, 0.83, 0.92);
    vec3 col = base + cyan * (flutes * 0.55 + wet * 0.35 + fres * 0.6);
    float alpha = 0.18 + flutes * 0.4 + wet * 0.18 + fres * 0.4;
    gl_FragColor = vec4(col, alpha);
  }
`;

const DROP_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPadX;
  uniform float uPadY;
  uniform vec2  uPadHalf;
  attribute vec3 aSeed;
  varying float vAlpha;
  void main() {
    float h = uPadHalf.x * 2.0;
    float y = uPadY + uPadHalf.x - mod(aSeed.x * h + uTime * (0.6 + aSeed.z * 0.9), h);
    vec3 p = vec3(uPadX + (aSeed.z - 0.5) * 0.3, y, (aSeed.y * 2.0 - 1.0) * uPadHalf.y * 0.95);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.6 + aSeed.z * 2.0) * uPixelRatio * (10.0 / -mv.z);
    float fromTop = (uPadY + uPadHalf.x - y) / h;
    vAlpha = smoothstep(0.0, 0.08, fromTop) * (1.0 - smoothstep(0.85, 1.0, fromTop));
  }
`;

const DROP_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(0.72, 0.95, 1.0, vAlpha * smoothstep(0.5, 0.1, d) * 0.9);
  }
`;

const FLOOR_VERT = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const FLOOR_FRAG = /* glsl */ `
  uniform float uPadX;
  uniform vec3 uHotA;
  uniform vec3 uCoolA;
  varying vec3 vWorld;
  float gridLine(float v) {
    float f = fract(v);
    float d = min(f, 1.0 - f);
    return 1.0 - smoothstep(0.0, fwidth(v) * 1.2, d);
  }
  void main() {
    vec2 g = vWorld.xz;
    float minor = max(gridLine(g.x), gridLine(g.y));
    float major = max(gridLine(g.x / 4.0), gridLine(g.y / 4.0));
    float fade = 1.0 - smoothstep(4.0, 15.0, length(vec2(g.x - uPadX * 0.6, g.y * 1.6)));
    float dx = vWorld.x - uPadX;
    vec3 tint = mix(uHotA, uCoolA, smoothstep(-1.0, 1.5, dx));
    vec3 col = mix(vec3(0.33, 0.41, 0.5), tint, 0.55);
    float a = (minor * 0.09 + major * 0.2) * fade;
    // Halo térmico bajo el flujo
    a += exp(-pow(dx + 3.5, 2.0) * 0.08 - g.y * g.y * 0.12) * 0.05 * (1.0 - step(0.0, dx));
    a += exp(-pow(dx - 3.5, 2.0) * 0.08 - g.y * g.y * 0.12) * 0.05 * step(0.0, dx);
    gl_FragColor = vec4(col, a);
  }
`;

/** Pequeño generador determinista: la escena es igual en cada visita. */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Disco uniforme: las corrientes llenan una sección circular, no un cuadrado. */
function laneInDisc(rand) {
  const r = Math.sqrt(rand());
  const a = rand() * Math.PI * 2;
  return [Math.cos(a) * r, Math.sin(a) * r];
}

export default function AirflowCanvas({ progress, labels, className = '' }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined; // sin WebGL queda el fondo CSS, que ya es correcto por sí solo
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1, 0.1, 80);

    const uniforms = {
      uTime: { value: 8 },
      uMouse: { value: new Vector3(99, 99, 0) },
      uMouseForce: { value: 0 },
      uPadX: { value: 2.6 },
      uPadY: { value: 0 },
      uPadHalf: { value: [1.55, 1.3] },
      uSpan: { value: 24 },
      uStart: { value: -13 },
      uSpeed: { value: 1 },
      uSize: { value: 2.6 },
      uPixelRatio: { value: pixelRatio },
      uHotA: { value: new Color('#ff5a1f') },
      uHotB: { value: new Color('#ffb347') },
      uCoolA: { value: new Color('#22b8d6') },
      uCoolB: { value: new Color('#bff4ff') },
    };

    // ── Corrientes de aire ──────────────────────────────────────────────────
    const COUNT = small ? 2600 : 6200;
    const rand = rng(1999);
    const seeds = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i++) {
      const [lx, ly] = laneInDisc(rand);
      seeds[i * 4] = lx;
      seeds[i * 4 + 1] = ly;
      seeds[i * 4 + 2] = rand();
      seeds[i * 4 + 3] = 0.55 + rand() * 0.9;
    }

    const lineSeeds = new Float32Array(COUNT * 2 * 4);
    const tails = new Float32Array(COUNT * 2);
    for (let i = 0; i < COUNT; i++) {
      for (let k = 0; k < 2; k++) {
        lineSeeds.set(seeds.subarray(i * 4, i * 4 + 4), (i * 2 + k) * 4);
        tails[i * 2 + k] = k;
      }
    }
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute('position', new BufferAttribute(new Float32Array(COUNT * 2 * 3), 3));
    lineGeo.setAttribute('aSeed', new BufferAttribute(lineSeeds, 4));
    lineGeo.setAttribute('aTail', new BufferAttribute(tails, 1));
    const lineMat = new ShaderMaterial({
      uniforms,
      vertexShader: LINE_VERT,
      fragmentShader: LINE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const lines = new LineSegments(lineGeo, lineMat);
    lines.frustumCulled = false;
    scene.add(lines);

    const pointGeo = new BufferGeometry();
    pointGeo.setAttribute('position', new BufferAttribute(new Float32Array(COUNT * 3), 3));
    pointGeo.setAttribute('aSeed', new BufferAttribute(seeds, 4));
    const pointMat = new ShaderMaterial({
      uniforms,
      vertexShader: POINT_VERT,
      fragmentShader: POINT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const points = new Points(pointGeo, pointMat);
    points.frustumCulled = false;
    scene.add(points);

    // ── Panel Chillcel® ─────────────────────────────────────────────────────
    const pad = new Group();
    const padGeo = new BoxGeometry(0.32, uniforms.uPadHalf.value[0] * 2, uniforms.uPadHalf.value[1] * 2);
    const padMat = new ShaderMaterial({
      uniforms: { uTime: uniforms.uTime, uAspect: { value: [1, 1.2] } },
      vertexShader: PAD_VERT,
      fragmentShader: PAD_FRAG,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
    pad.add(new Mesh(padGeo, padMat));
    const frameGeo = new EdgesGeometry(padGeo);
    const frameMat = new LineBasicMaterial({ color: '#5fd3eb', transparent: true, opacity: 0.75 });
    pad.add(new LineSegments(frameGeo, frameMat));

    // Rejilla de distribución de agua sobre el panel
    const railGeo = new BoxGeometry(0.5, 0.06, uniforms.uPadHalf.value[1] * 2 + 0.2);
    railGeo.translate(0, uniforms.uPadHalf.value[0] + 0.12, 0);
    const railEdges = new EdgesGeometry(railGeo);
    pad.add(new LineSegments(railEdges, frameMat));
    scene.add(pad);

    // ── Ventilador aguas abajo ──────────────────────────────────────────────
    const fan = new Group();
    const fanVerts = [];
    const R = 1.25;
    const SEG = 72;
    for (let i = 0; i < SEG; i++) {
      const a0 = (i / SEG) * Math.PI * 2;
      const a1 = ((i + 1) / SEG) * Math.PI * 2;
      fanVerts.push(0, Math.cos(a0) * R, Math.sin(a0) * R, 0, Math.cos(a1) * R, Math.sin(a1) * R);
    }
    const blades = new Group();
    const bladeVerts = [];
    for (let b = 0; b < 7; b++) {
      const base = (b / 7) * Math.PI * 2;
      let prev = null;
      for (let j = 0; j <= 10; j++) {
        const r = 0.18 + (j / 10) * (R - 0.25);
        const a = base + (j / 10) * 0.75;
        const pt = [0, Math.cos(a) * r, Math.sin(a) * r];
        if (prev) bladeVerts.push(...prev, ...pt);
        prev = pt;
      }
    }
    const ringGeo = new BufferGeometry();
    ringGeo.setAttribute('position', new BufferAttribute(new Float32Array(fanVerts), 3));
    const bladeGeo = new BufferGeometry();
    bladeGeo.setAttribute('position', new BufferAttribute(new Float32Array(bladeVerts), 3));
    const fanMat = new LineBasicMaterial({ color: '#7fdcef', transparent: true, opacity: 0.32 });
    fan.add(new LineSegments(ringGeo, fanMat));
    blades.add(new LineSegments(bladeGeo, fanMat));
    fan.add(blades);
    scene.add(fan);

    // ── Gotas sobre el panel ────────────────────────────────────────────────
    const DROPS = small ? 90 : 220;
    const dropSeeds = new Float32Array(DROPS * 3);
    for (let i = 0; i < DROPS * 3; i++) dropSeeds[i] = rand();
    const dropGeo = new BufferGeometry();
    dropGeo.setAttribute('position', new BufferAttribute(new Float32Array(DROPS * 3), 3));
    dropGeo.setAttribute('aSeed', new BufferAttribute(dropSeeds, 3));
    const dropMat = new ShaderMaterial({
      uniforms,
      vertexShader: DROP_VERT,
      fragmentShader: DROP_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const drops = new Points(dropGeo, dropMat);
    drops.frustumCulled = false;
    scene.add(drops);

    // ── Piso de plano técnico ───────────────────────────────────────────────
    const floorGeo = new PlaneGeometry(60, 30, 1, 1);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new ShaderMaterial({
      uniforms,
      vertexShader: FLOOR_VERT,
      fragmentShader: FLOOR_FRAG,
      transparent: true,
      depthWrite: false,
    });
    const floor = new Mesh(floorGeo, floorMat);
    floor.position.y = -3.4;
    scene.add(floor);

    // ── Composición según el ancho ──────────────────────────────────────────
    const layout = { camBase: new Vector3(), look: new Vector3() };

    function applyLayout() {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      const aspect = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;

      if (aspect < 0.85) {
        // Vertical: el texto arriba, el panel abajo y centrado
        uniforms.uPadX.value = 0.6;
        uniforms.uPadY.value = -2.6;
        uniforms.uStart.value = -10;
        uniforms.uSpan.value = 20;
        layout.camBase.set(0, -0.6, 17.5);
        layout.look.set(0.4, -1.6, 0);
      } else if (aspect < 1.35) {
        uniforms.uPadX.value = 2.3;
        uniforms.uPadY.value = -0.6;
        uniforms.uStart.value = -12;
        uniforms.uSpan.value = 23;
        layout.camBase.set(-1, 0.8, 13);
        layout.look.set(1.6, -0.4, 0);
      } else {
        uniforms.uPadX.value = 2.8;
        uniforms.uPadY.value = 0;
        uniforms.uStart.value = -13;
        uniforms.uSpan.value = 25;
        layout.camBase.set(-1.6, 1.0, 12.6);
        layout.look.set(1.2, -0.2, 0);
      }
      pad.position.set(uniforms.uPadX.value, uniforms.uPadY.value, 0);
      fan.position.set(uniforms.uPadX.value + 1.15, uniforms.uPadY.value, 0);
      camera.updateProjectionMatrix();
    }
    applyLayout();

    // ── Puntero ─────────────────────────────────────────────────────────────
    const pointer = { x: 0, y: 0, active: false };
    const smooth = { x: 0, y: 0, force: 0 };
    const ndc = new Vector3();
    const dir = new Vector3();

    function onPointerMove(e) {
      const rect = host.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointer.active = e.clientY >= rect.top && e.clientY <= rect.bottom;
    }
    function onPointerLeave() {
      pointer.active = false;
    }
    if (!reduceMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    // ── Etiquetas en el espacio 3D ──────────────────────────────────────────
    const anchors = [
      new Vector3(), // entrada
      new Vector3(), // panel
      new Vector3(), // salida
    ];
    const proj = new Vector3();
    function placeLabels() {
      if (!labels?.current) return;
      const px = uniforms.uPadX.value;
      const py = uniforms.uPadY.value;
      const hh = uniforms.uPadHalf.value[0];
      anchors[0].set(px - 2.4, py - hh - 0.35, 0.8);
      anchors[1].set(px, py + hh + 0.55, 0);
      anchors[2].set(px + 3.6, py + hh * 0.85, -0.2);
      const w = host.clientWidth;
      const h = host.clientHeight;
      labels.current.forEach((el, i) => {
        if (!el || !anchors[i]) return;
        proj.copy(anchors[i]).project(camera);
        const x = (proj.x * 0.5 + 0.5) * w;
        const y = (-proj.y * 0.5 + 0.5) * h;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });
    }

    // ── Bucle ───────────────────────────────────────────────────────────────
    let raf = 0;
    let running = false;
    let last = performance.now();
    let visible = true;

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = progress ? progress.get() : 0;

      uniforms.uSpeed.value = 1 + p * 2.2;
      uniforms.uTime.value += dt;

      // Cursor proyectado sobre el plano z = 0
      ndc.set(pointer.x, pointer.y, 0.5).unproject(camera);
      dir.copy(ndc).sub(camera.position).normalize();
      const t = -camera.position.z / dir.z;
      const targetX = camera.position.x + dir.x * t;
      const targetY = camera.position.y + dir.y * t;
      smooth.x += (targetX - smooth.x) * 0.12;
      smooth.y += (targetY - smooth.y) * 0.12;
      smooth.force += ((pointer.active ? 1 : 0) - smooth.force) * 0.06;
      uniforms.uMouse.value.set(smooth.x, smooth.y, 0);
      uniforms.uMouseForce.value = smooth.force;

      // Cámara: deriva lenta, paralaje con el cursor y entrada al panel con el scroll
      const time = uniforms.uTime.value;
      camera.position.set(
        layout.camBase.x + pointer.x * 0.45 * smooth.force + Math.sin(time * 0.13) * 0.25 + p * (layout.look.x - layout.camBase.x) * 0.9,
        layout.camBase.y + pointer.y * 0.3 * smooth.force + Math.cos(time * 0.11) * 0.15 - p * 0.6,
        layout.camBase.z - p * (layout.camBase.z * 0.55)
      );
      camera.lookAt(layout.look.x + p * 1.2, layout.look.y, layout.look.z);

      blades.rotation.x = -time * 3.2 * uniforms.uSpeed.value;
      placeLabels();
      renderer.render(scene, camera);

      if (running) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduceMotion) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      },
      { threshold: 0 }
    );
    io.observe(host);

    function onVisibility() {
      if (document.hidden) stop();
      else if (visible) start();
    }
    document.addEventListener('visibilitychange', onVisibility);

    const ro = new ResizeObserver(() => {
      applyLayout();
      if (!running) frame(performance.now());
    });
    ro.observe(host);

    // Primer cuadro inmediato (y único con movimiento reducido)
    frame(performance.now());
    host.dataset.ready = 'true';

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      [lineGeo, pointGeo, padGeo, frameGeo, railGeo, railEdges, ringGeo, bladeGeo, dropGeo, floorGeo].forEach((g) => g.dispose());
      [lineMat, pointMat, padMat, frameMat, fanMat, dropMat, floorMat].forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, labels]);

  return <div ref={hostRef} className={className} />;
}
