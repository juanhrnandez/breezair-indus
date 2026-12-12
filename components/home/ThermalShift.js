'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';

const ThermalCanvas = dynamic(() => import('./ThermalCanvas'), { ssr: false });

/**
 * La nave, antes y después, contada con el scroll.
 *
 * Cifras: todas salen de contenido ya publicado en el sitio —diferencia
 * interior-exterior de +5 a +8 °C, salto de 8 a 12 °C en clima seco, y el
 * modelo de la calculadora (0.040 kW/m² de aire acondicionado frente a
 * 0.006 kW/m² evaporativo)—. La sección dice que es una simulación ilustrativa.
 */

const COOL = [0.42, 0.8];
const T_HOT = 39;
const T_COOL = 27;
const EXTERIOR = 34;

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const PASOS = [
  {
    rango: [0, 0.2],
    fase: '01 · Mediodía, sin climatizar',
    titulo: 'El calor se acumula sobre la gente que trabaja',
    texto:
      'Máquinas, personas y una cubierta al sol. Sin renovación de aire, el interior queda de 5 a 8 °C por encima del exterior y la planta opera dentro de ese calor.',
  },
  {
    rango: [0.2, 0.42],
    fase: '02 · Instalación en cubierta',
    titulo: 'Los equipos se montan en el techo, sin obra mayor',
    texto:
      'Cada Breezair toma aire 100 % exterior, lo filtra y lo enfría al pasarlo por paneles Chillcel® húmedos. La distribución se diseña por zonas de trabajo, no por metros cuadrados.',
  },
  {
    rango: [0.42, 0.8],
    fase: '03 · Arranque',
    titulo: 'El aire frío baja y desplaza al caliente',
    texto:
      'El aire fresco entra por arriba, cae a la zona de trabajo y empuja el aire caliente fuera por ventilas y puertas. En clima seco, el salto habitual es de 8 a 12 °C frente al exterior.',
  },
  {
    rango: [0.8, 1],
    fase: '04 · Resultado',
    titulo: 'Una nave fresca con una fracción de la energía',
    texto: 'El mismo espacio, con aire renovado de forma continua y una carga eléctrica mucho menor.',
  },
];

function Paso({ paso, i, progress }) {
  const [a, b] = paso.rango;
  const first = i === 0;
  const lastStep = i === PASOS.length - 1;
  const opacity = useTransform(
    progress,
    [a - 0.03, a + 0.01, b - 0.03, b + 0.01],
    [first ? 1 : 0, 1, 1, lastStep ? 1 : 0]
  );
  const y = useTransform(progress, [a - 0.03, a + 0.01, b - 0.03, b + 0.01], [first ? 0 : 24, 0, 0, lastStep ? 0 : -24]);

  return (
    <motion.div style={{ opacity, y }} className={`${first ? 'relative' : 'absolute inset-x-0 top-0'}`}>
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5FD3EB]">{paso.fase}</p>
      <h3 className="mt-4 font-display text-[clamp(1.9rem,3.4vw,3rem)] font-bold uppercase leading-[0.95] text-white">
        {paso.titulo}
      </h3>
      <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300 md:text-lg">{paso.texto}</p>
    </motion.div>
  );
}

export default function ThermalShift() {
  const ref = useRef(null);
  const [sceneOn, setSceneOn] = useState(false);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // Monta la escena un poco antes de que la sección llegue a pantalla
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSceneOn(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const coolT = useTransform(p, (v) => easeInOut(clamp01((v - COOL[0]) / (COOL[1] - COOL[0]))));
  const temp = useTransform(coolT, (c) => (T_HOT - (T_HOT - T_COOL) * c).toFixed(1));
  const tempColor = useTransform(coolT, [0, 0.5, 1], ['#ff7a3d', '#e9f6ff', '#5FD3EB']);
  const marker = useTransform(coolT, (c) => `${(((T_HOT - (T_HOT - T_COOL) * c) - 22) / 20) * 100}%`);
  const delta = useTransform(coolT, (c) => {
    const d = T_HOT - (T_HOT - T_COOL) * c - EXTERIOR;
    return `${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(1)} °C`;
  });

  const energyIn = useTransform(p, [0.8, 0.84], [0, 1]);
  const barAC = useTransform(p, [0.8, 0.9], ['0%', '100%']);
  const barBZ = useTransform(p, [0.84, 0.94], ['0%', '15%']);
  const progressBar = useTransform(p, [0, 1], ['0%', '100%']);

  return (
    <section
      ref={ref}
      id="simulacion"
      aria-labelledby="simulacion-title"
      className="relative bg-[#05090F] text-white"
      style={{ height: '420vh' }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Fondo: retícula de plano y halo */}
        <div aria-hidden="true" className="absolute inset-0">
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage: 'radial-gradient(ellipse 70% 70% at 60% 50%, #000 20%, transparent 75%)',
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_62%_55%,rgba(34,184,214,0.08),transparent_70%)]" />
        </div>

        {/* Escena */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[6%] h-[56%] lg:inset-0 lg:h-full">
          {sceneOn && <ThermalCanvas progress={p} className="bz-scene-in absolute inset-0" />}
        </div>

        <div className="container-premium relative flex h-full flex-col justify-end pb-8 pt-24 lg:justify-center lg:pb-0 lg:pt-28">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* ── Narrativa ─────────────────────────────────────────────── */}
            <div className="lg:col-span-5 xl:col-span-4">
              <h2 id="simulacion-title" className="sr-only">
                Simulación térmica de una nave industrial con enfriamiento evaporativo Breezair
              </h2>
              <div className="relative min-h-[15rem] md:min-h-[17rem]">
                {PASOS.map((paso, i) => (
                  <Paso key={paso.fase} paso={paso} i={i} progress={p} />
                ))}
              </div>

              {/* Comparativa de consumo: aparece en el último paso */}
              <motion.div style={{ opacity: energyIn }} className="mt-2 hidden max-w-md lg:block">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-slate-400">
                  Consumo eléctrico estimado · nave de 5,000 m²
                </p>
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-slate-300">Aire acondicionado</span>
                      <span className="font-mono tabular text-[#ff9a66]">200 kW</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/8">
                      <motion.div style={{ width: barAC }} className="h-full rounded-full bg-gradient-to-r from-[#ff7a3d] to-[#e5232b]" />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-semibold text-white">Breezair</span>
                      <span className="font-mono tabular text-[#5FD3EB]">30 kW</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/8">
                      <motion.div style={{ width: barBZ }} className="h-full rounded-full bg-gradient-to-r from-[#22B8D6] to-[#a8f0ff]" />
                    </div>
                  </div>
                </div>
                <Link
                  href="#calculadora"
                  className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#5FD3EB] hover:text-white"
                >
                  Calcula el consumo de tu nave
                  <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5-5 5M6 12h12" />
                  </svg>
                </Link>
              </motion.div>
            </div>
          </div>

          {/* ── Lectura de temperatura ─────────────────────────────────── */}
          <div className="pointer-events-none absolute right-4 top-20 rounded-2xl p-3 text-right lg:right-[var(--spacing-container)] lg:bg-[#05090F]/70 lg:backdrop-blur-md lg:bottom-20 lg:top-auto lg:p-5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-slate-400">Zona de trabajo</p>
            <p className="mt-1 flex items-baseline justify-end gap-1 font-display font-bold leading-none tabular">
              <motion.span style={{ color: tempColor }} className="text-[clamp(2.25rem,7vw,6rem)]">
                {temp}
              </motion.span>
              <span className="text-lg text-white/70 lg:text-3xl">°C</span>
            </p>
            <div className="ml-auto mt-3 hidden w-56 lg:block">
              <div className="relative h-1.5 rounded-full bg-gradient-to-r from-[#0A4FA0] via-[#c8f4ff] to-[#e5232b]">
                <motion.span
                  style={{ left: marker }}
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#05090F]"
                />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
                <span>22°</span>
                <span>42°</span>
              </div>
            </div>
            <p className="mt-2 font-mono text-[10px] text-slate-400 lg:text-[11px]">
              Exterior {EXTERIOR} °C · <motion.span className="text-white/80">{delta}</motion.span>
            </p>
          </div>

          {/* ── Avance y nota ──────────────────────────────────────────── */}
          <div className="mt-8 lg:absolute lg:inset-x-[var(--spacing-container)] lg:bottom-8 lg:mt-0">
            <div className="h-px w-full bg-white/10">
              <motion.div style={{ width: progressBar }} className="h-px bg-[#5FD3EB]" />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
              <span>Simulación ilustrativa · el resultado real depende del bulbo húmedo de tu zona</span>
              <span className="hidden sm:inline">Consumo: modelo de la calculadora (0.040 vs 0.006 kW/m²)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
