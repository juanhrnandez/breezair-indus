'use client';

import { useEffect, useRef } from 'react';
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  EdgesGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';

/**
 * Nave industrial vista como cámara termográfica.
 *
 * El piso es una retícula de celdas cuya altura y color son la temperatura del
 * aire en la zona de trabajo. El avance del scroll cuenta la historia completa:
 * nave caliente con aire estratificado → se montan los equipos en cubierta →
 * el aire frío baja y desplaza al caliente, celda por celda, desde cada equipo.
 *
 * La temperatura de cada celda se calcula en la GPU a partir de dos uniformes
 * (radio del frente frío e intensidad), así que el scroll no reescribe buffers.
 */

const GX = 30;
const GZ = 16;
const CELL = 0.5;
const ROOF_EAVE = 4.2;
const ROOF_RIDGE = 5.3;
const HALF_X = 7.9;
const HALF_Z = 4.4;

const UNITS = [
  [-4.6, -1.9],
  [0, -1.9],
  [4.6, -1.9],
  [-4.6, 1.9],
  [0, 1.9],
  [4.6, 1.9],
];

const roofY = (z) => ROOF_RIDGE - (Math.abs(z) / HALF_Z) * (ROOF_RIDGE - ROOF_EAVE);

const CELL_VERT = /* glsl */ `
  attribute vec3 aData; // x: calor base, y: distancia al equipo más cercano, z: aleatorio
  uniform float uTime;
  uniform float uWave;
  uniform float uCool;
  varying vec3 vColor;
  varying float vShade;

  vec3 ramp(float t) {
    vec3 c0 = vec3(0.039, 0.31, 0.627);
    vec3 c1 = vec3(0.133, 0.72, 0.84);
    vec3 c2 = vec3(0.78, 0.96, 1.0);
    vec3 c3 = vec3(1.0, 0.8, 0.4);
    vec3 c4 = vec3(1.0, 0.42, 0.13);
    vec3 c5 = vec3(0.82, 0.1, 0.12);
    t = clamp(t, 0.0, 1.0);
    if (t < 0.2)  return mix(c0, c1, t / 0.2);
    if (t < 0.42) return mix(c1, c2, (t - 0.2) / 0.22);
    if (t < 0.6)  return mix(c2, c3, (t - 0.42) / 0.18);
    if (t < 0.8)  return mix(c3, c4, (t - 0.6) / 0.2);
    return mix(c4, c5, (t - 0.8) / 0.2);
  }

  void main() {
    float cooled = (1.0 - smoothstep(uWave - 1.8, uWave, aData.y)) * uCool;
    float shimmer = sin(uTime * 1.7 + aData.z * 40.0) * 0.04 * (1.0 - cooled);
    float hotT  = 0.7 + aData.x * 0.3 + shimmer;
    float coolT = 0.08 + aData.x * 0.16 + sin(uTime * 1.1 + aData.z * 30.0) * 0.012;
    float temp = mix(hotT, coolT, cooled);

    float front = exp(-pow(aData.y - uWave + 0.7, 2.0) * 2.5) * uCool;

    vec3 pos = position;
    pos.y *= 0.08 + temp * 1.35 + front * 0.35;
    vec4 world = modelMatrix * instanceMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;

    vColor = ramp(temp) + vec3(0.55, 0.9, 1.0) * front * 0.55;
    vec3 n = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    vShade = 0.42 + 0.58 * max(n.y, 0.0) + 0.22 * max(n.x, 0.0) + 0.08 * max(n.z, 0.0);
  }
`;

const CELL_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vShade;
  void main() {
    gl_FragColor = vec4(vColor * vShade, 1.0);
  }
`;

const UNIT_VERT = /* glsl */ `
  varying float vShade;
  void main() {
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vShade = 0.45 + 0.55 * max(n.y, 0.0) + 0.2 * max(n.x, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const UNIT_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying float vShade;
  void main() {
    gl_FragColor = vec4(vec3(0.52, 0.6, 0.68) * vShade, uOpacity);
  }
`;

const STREAM_VERT = /* glsl */ `
  attribute vec3 aUnit;
  attribute vec3 aSeed;
  uniform float uTime;
  uniform float uStream;
  uniform float uPixelRatio;
  uniform float uZoom;
  varying float vAlpha;
  void main() {
    float h = aUnit.y - 0.15;
    float fall = mod(aSeed.x + uTime * (0.35 + aSeed.z * 0.3), 1.0);
    float y = aUnit.y - fall * h;
    float ang = aSeed.y * 6.2831 + fall * 1.2;
    float r = mix(0.15, 1.9, pow(fall, 1.4)) * (0.35 + aSeed.z * 0.65);
    vec3 p = vec3(aUnit.x + cos(ang) * r, y, aUnit.z + sin(ang) * r);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.0 + aSeed.z * 2.5) * uPixelRatio * uZoom;
    vAlpha = uStream * smoothstep(0.0, 0.1, fall) * (1.0 - smoothstep(0.8, 1.0, fall)) * 0.85;
  }
`;

const HEAT_VERT = /* glsl */ `
  attribute vec3 aSeed;
  uniform float uTime;
  uniform float uHeat;
  uniform float uPixelRatio;
  uniform float uZoom;
  varying float vAlpha;
  void main() {
    float rise = mod(aSeed.y + uTime * (0.08 + aSeed.z * 0.1), 1.0);
    vec3 p = vec3(
      (aSeed.x * 2.0 - 1.0) * 7.4 + sin(uTime * 0.6 + aSeed.z * 20.0) * 0.25,
      0.3 + rise * 4.4,
      (fract(aSeed.x * 91.7 + aSeed.z) * 2.0 - 1.0) * 4.0
    );
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.6 + aSeed.z * 2.2) * uPixelRatio * uZoom;
    // El calor se acumula bajo la cubierta: más visible cuanto más alto
    vAlpha = uHeat * (0.25 + rise * 0.75) * smoothstep(0.0, 0.1, rise) * (1.0 - smoothstep(0.92, 1.0, rise));
  }
`;

const DOT_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor, vAlpha * smoothstep(0.5, 0.05, d));
  }
`;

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

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Fases del recorrido, compartidas con el texto de la sección. */
export const PHASES = {
  drop: [0.2, 0.4],
  cool: [0.42, 0.8],
};

export default function ThermalCanvas({ progress, className = '' }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }
    const small = window.innerWidth < 768;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const world = new Group();
    scene.add(world);
    const camera = new OrthographicCamera(-1, 1, 1, -1, -100, 200);

    const shared = {
      uTime: { value: 0 },
      uWave: { value: 0 },
      uCool: { value: 0 },
      uStream: { value: 0 },
      uHeat: { value: 1 },
      uPixelRatio: { value: pixelRatio },
      uZoom: { value: 1 },
    };

    // ── Celdas térmicas del piso ────────────────────────────────────────────
    const rand = rng(2026);
    const hotspots = [
      [-5.6, -2.6, 1.0, 1.6],
      [2.4, 2.9, 0.85, 1.8],
      [6.2, -1.2, 0.7, 1.4],
      [-1.8, 0.4, 0.5, 2.2],
    ];
    const cellGeo = new BoxGeometry(CELL * 0.86, 1, CELL * 0.86);
    cellGeo.translate(0, 0.5, 0);
    const count = GX * GZ;
    const data = new Float32Array(count * 3);
    const cellMat = new ShaderMaterial({ uniforms: shared, vertexShader: CELL_VERT, fragmentShader: CELL_FRAG });
    const cells = new InstancedMesh(cellGeo, cellMat, count);
    const m = new Matrix4();
    let n = 0;
    for (let i = 0; i < GX; i++) {
      for (let j = 0; j < GZ; j++) {
        const x = -((GX - 1) * CELL) / 2 + i * CELL;
        const z = -((GZ - 1) * CELL) / 2 + j * CELL;
        m.makeTranslation(x, 0, z);
        cells.setMatrixAt(n, m);

        let heat = 0.18 * rand() + 0.12 * ((z + 4) / 8); // fachada sur más caliente
        hotspots.forEach(([hx, hz, amp, rad]) => {
          heat += amp * Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (rad * rad));
        });
        let dist = Infinity;
        UNITS.forEach(([ux, uz]) => {
          dist = Math.min(dist, Math.hypot(x - ux, (z - uz) * 1.15));
        });
        data[n * 3] = Math.min(heat, 1);
        data[n * 3 + 1] = dist;
        data[n * 3 + 2] = rand();
        n++;
      }
    }
    cells.geometry.setAttribute('aData', new InstancedBufferAttribute(data, 3));
    cells.instanceMatrix.needsUpdate = true;
    world.add(cells);

    // Losa base
    const slabGeo = new BoxGeometry(HALF_X * 2, 0.12, HALF_Z * 2);
    slabGeo.translate(0, -0.07, 0);
    const slabMat = new ShaderMaterial({
      vertexShader: UNIT_VERT,
      fragmentShader: /* glsl */ `varying float vShade; void main(){ gl_FragColor = vec4(vec3(0.07,0.11,0.16) * (0.6 + vShade * 0.6), 1.0); }`,
    });
    world.add(new Mesh(slabGeo, slabMat));

    // ── Estructura de la nave (sólo aristas) ────────────────────────────────
    const v = [];
    const seg = (a, b) => v.push(...a, ...b);
    const bays = 7;
    for (let b = 0; b < bays; b++) {
      const x = -HALF_X + (b / (bays - 1)) * HALF_X * 2;
      seg([x, 0, -HALF_Z], [x, ROOF_EAVE, -HALF_Z]);
      seg([x, 0, HALF_Z], [x, ROOF_EAVE, HALF_Z]);
      seg([x, ROOF_EAVE, -HALF_Z], [x, ROOF_RIDGE, 0]);
      seg([x, ROOF_RIDGE, 0], [x, ROOF_EAVE, HALF_Z]);
      seg([x, ROOF_EAVE, -HALF_Z], [x, ROOF_EAVE, HALF_Z]);
      // Diagonales de la armadura
      seg([x, ROOF_EAVE, -HALF_Z / 2], [x, roofY(-HALF_Z / 2), -HALF_Z / 2]);
      seg([x, ROOF_EAVE, HALF_Z / 2], [x, roofY(HALF_Z / 2), HALF_Z / 2]);
    }
    seg([-HALF_X, ROOF_EAVE, -HALF_Z], [HALF_X, ROOF_EAVE, -HALF_Z]);
    seg([-HALF_X, ROOF_EAVE, HALF_Z], [HALF_X, ROOF_EAVE, HALF_Z]);
    seg([-HALF_X, ROOF_RIDGE, 0], [HALF_X, ROOF_RIDGE, 0]);
    seg([-HALF_X, 0, -HALF_Z], [HALF_X, 0, -HALF_Z]);
    seg([-HALF_X, 0, HALF_Z], [HALF_X, 0, HALF_Z]);
    // Puertas de andén en la fachada frontal
    for (let d = 0; d < 4; d++) {
      const x0 = -6 + d * 1.6;
      seg([x0, 0, HALF_Z], [x0, 2, HALF_Z]);
      seg([x0, 2, HALF_Z], [x0 + 1.1, 2, HALF_Z]);
      seg([x0 + 1.1, 2, HALF_Z], [x0 + 1.1, 0, HALF_Z]);
    }
    const frameGeo = new BufferGeometry();
    frameGeo.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
    const frameMat = new LineBasicMaterial({ color: '#8aa0b8', transparent: true, opacity: 0.38 });
    world.add(new LineSegments(frameGeo, frameMat));

    // ── Equipos Breezair en cubierta ────────────────────────────────────────
    const unitGeo = new BoxGeometry(1.05, 0.62, 1.05);
    unitGeo.translate(0, 0.31, 0);
    const unitEdges = new EdgesGeometry(unitGeo);
    const unitMats = [];
    const unitEdgeMats = [];
    const units = UNITS.map(([x, z]) => {
      const g = new Group();
      const mat = new ShaderMaterial({
        uniforms: { uOpacity: { value: 0 } },
        vertexShader: UNIT_VERT,
        fragmentShader: UNIT_FRAG,
        transparent: true,
      });
      const em = new LineBasicMaterial({ color: '#5fd3eb', transparent: true, opacity: 0 });
      unitMats.push(mat);
      unitEdgeMats.push(em);
      g.add(new Mesh(unitGeo, mat));
      g.add(new LineSegments(unitEdges, em));
      g.userData.baseY = roofY(z);
      g.position.set(x, g.userData.baseY + 8, z);
      world.add(g);
      return g;
    });

    // ── Aire frío descendiendo desde cada equipo ────────────────────────────
    const PER = small ? 110 : 220;
    const sUnit = new Float32Array(UNITS.length * PER * 3);
    const sSeed = new Float32Array(UNITS.length * PER * 3);
    UNITS.forEach(([x, z], u) => {
      for (let k = 0; k < PER; k++) {
        const o = (u * PER + k) * 3;
        sUnit[o] = x;
        sUnit[o + 1] = roofY(z) - 0.05;
        sUnit[o + 2] = z;
        sSeed[o] = rand();
        sSeed[o + 1] = rand();
        sSeed[o + 2] = rand();
      }
    });
    const streamGeo = new BufferGeometry();
    streamGeo.setAttribute('position', new BufferAttribute(new Float32Array(sUnit.length), 3));
    streamGeo.setAttribute('aUnit', new BufferAttribute(sUnit, 3));
    streamGeo.setAttribute('aSeed', new BufferAttribute(sSeed, 3));
    const streamMat = new ShaderMaterial({
      uniforms: { ...shared, uColor: { value: new Vector3(0.45, 0.9, 1.0) } },
      vertexShader: STREAM_VERT,
      fragmentShader: DOT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const stream = new Points(streamGeo, streamMat);
    stream.frustumCulled = false;
    world.add(stream);

    // ── Calor ascendiendo y estratificándose ────────────────────────────────
    const HEAT = small ? 260 : 520;
    const hSeed = new Float32Array(HEAT * 3);
    for (let i = 0; i < hSeed.length; i++) hSeed[i] = rand();
    const heatGeo = new BufferGeometry();
    heatGeo.setAttribute('position', new BufferAttribute(new Float32Array(HEAT * 3), 3));
    heatGeo.setAttribute('aSeed', new BufferAttribute(hSeed, 3));
    const heatMat = new ShaderMaterial({
      uniforms: { ...shared, uColor: { value: new Vector3(1.0, 0.48, 0.2) } },
      vertexShader: HEAT_VERT,
      fragmentShader: DOT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const heat = new Points(heatGeo, heatMat);
    heat.frustumCulled = false;
    world.add(heat);

    const target = new Vector3(0.4, 3.1, 0);

    // ── Encuadre ────────────────────────────────────────────────────────────
    const view = { half: 9, shift: 0, tx: 0.4, ty: 3.1 };
    function applyLayout() {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      // Alto de vista suficiente para que la nave entera quepa a cualquier ancho
      view.half = aspect < 1 ? 12.5 / aspect : aspect < 1.5 ? 10.4 : 9.4;
      view.shift = aspect >= 1.2 ? 0.26 : 0;
      // En vertical la lectura ocupa la esquina derecha: la nave se corre a la izquierda
      view.tx = aspect < 1 ? 2.2 : 0.4;
      view.ty = aspect < 1 ? 1.2 : 3.1;
      target.set(view.tx, view.ty, 0);
      camera.top = view.half;
      camera.bottom = -view.half;
      const hw = view.half * aspect;
      camera.left = -hw * (1 + view.shift);
      camera.right = hw * (1 - view.shift);
      camera.updateProjectionMatrix();
    }
    applyLayout();

    let smoothP = progress ? progress.get() : 0;
    let raf = 0;
    let running = false;
    let last = performance.now();
    let visible = false;

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const goal = progress ? progress.get() : 0;
      smoothP += (goal - smoothP) * (reduceMotion ? 1 : 0.09);
      const p = smoothP;
      if (!reduceMotion) shared.uTime.value += dt;

      // Equipos: bajan uno tras otro sobre la cubierta
      const [d0, d1] = PHASES.drop;
      units.forEach((g, i) => {
        const local = clamp01((p - d0 - i * 0.028) / (d1 - d0 - 0.14));
        const e = easeOutExpo(local);
        g.position.y = g.userData.baseY + (1 - e) * 8;
        unitMats[i].uniforms.uOpacity.value = Math.min(local * 3, 1);
        unitEdgeMats[i].opacity = Math.min(local * 3, 1) * 0.9;
      });

      const [c0, c1] = PHASES.cool;
      const cool = clamp01((p - c0) / (c1 - c0));
      shared.uCool.value = clamp01((p - c0) / 0.05);
      shared.uWave.value = easeInOut(cool) * 6.2;
      shared.uStream.value = clamp01((p - (c0 - 0.03)) / 0.06);
      shared.uHeat.value = 1 - easeInOut(cool) * 0.92;

      // Cámara isométrica que gira despacio con el recorrido
      const ang = -0.72 + p * 0.5 + (reduceMotion ? 0 : Math.sin(shared.uTime.value * 0.15) * 0.03);
      camera.position.set(Math.sin(ang) * 30 + target.x, 21 - p * 3, Math.cos(ang) * 30 + target.z);
      camera.lookAt(target);
      camera.zoom = 1 + p * 0.1;
      shared.uZoom.value = camera.zoom * (8.6 / view.half);
      camera.updateProjectionMatrix();

      renderer.render(scene, camera);
      if (running) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    // Con movimiento reducido no hay bucle: se redibuja sólo cuando cambia el scroll
    const unsub = reduceMotion && progress ? progress.on('change', () => frame(performance.now())) : null;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !document.hidden && !reduceMotion) start();
        else stop();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(host);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible && !reduceMotion) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const ro = new ResizeObserver(() => {
      applyLayout();
      if (!running) frame(performance.now());
    });
    ro.observe(host);
    frame(performance.now());

    return () => {
      stop();
      unsub?.();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      [cellGeo, slabGeo, frameGeo, unitGeo, unitEdges, streamGeo, heatGeo].forEach((g) => g.dispose());
      [cellMat, slabMat, frameMat, streamMat, heatMat, ...unitMats, ...unitEdgeMats].forEach((mt) => mt.dispose());
      cells.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div ref={hostRef} className={className} />;
}
