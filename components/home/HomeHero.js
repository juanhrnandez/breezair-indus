'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { whatsappLink } from '@/lib/site';
import { trackContactClick } from '@/lib/analytics';

// three.js sólo en el cliente y fuera del bundle inicial: el titular pinta
// primero y la escena llega después, sin bloquear el LCP.
const AirflowCanvas = dynamic(() => import('./AirflowCanvas'), { ssr: false });

const CIFRAS = [
  { valor: 87, decimales: 0, prefijo: 'hasta ', unidad: '%', label: 'Menos consumo eléctrico', nota: 'frente a aire acondicionado' },
  { valor: 100, decimales: 0, unidad: '%', label: 'Aire exterior filtrado', nota: 'sin recirculación' },
  { valor: 1.5, decimales: 1, unidad: 'kW', label: 'Por equipo TBSI 580', nota: '≈ 17,000 m³/h de caudal' },
];

const ETIQUETAS = [
  { titulo: 'Aire exterior', dato: 'caliente y seco' },
  { titulo: 'Panel Chillcel®', dato: 'el agua se evapora' },
  { titulo: 'Aire a la nave', dato: '−8 a −12 °C en clima seco' },
];

/** Cifra que cuenta desde cero al montar. El HTML servido ya trae el valor final. */
function Contador({ valor, decimales, reduce }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reduce || !ref.current) return undefined;
    const el = ref.current;
    const fmt = (v) => v.toFixed(decimales);
    el.textContent = fmt(0);
    const controls = animate(0, valor, {
      duration: 1.8,
      delay: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = fmt(v);
      },
    });
    return () => controls.stop();
  }, [valor, decimales, reduce]);
  return <span ref={ref}>{valor.toFixed(decimales)}</span>;
}

/** Botón que se deja atraer por el cursor: una respuesta física, no un adorno. */
function BotonMagnetico({ children, className, ...props }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });
  const reduce = useReducedMotion();

  return (
    <motion.span
      style={{ x: sx, y: sy, display: 'inline-flex' }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.22);
        y.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <Link className={className} {...props}>
        {children}
      </Link>
    </motion.span>
  );
}

export default function HomeHero() {
  const sectionRef = useRef(null);
  const labelsRef = useRef([]);
  const reduce = useReducedMotion();
  const [sceneOn, setSceneOn] = useState(false);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const veil = useTransform(scrollYProgress, [0.3, 1], [0, 1]);

  // La escena espera a que el navegador esté libre para no competir con el primer pintado
  useEffect(() => {
    const go = () => setSceneOn(true);
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(go, { timeout: 900 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(go, 300);
    return () => clearTimeout(id);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate min-h-[100svh] overflow-hidden bg-[#060B12] text-white"
      aria-labelledby="hero-title"
    >
      {/* ── Atmósfera base: visible aunque no haya WebGL ──────────────────── */}
      <div aria-hidden="true" className="absolute inset-0 -z-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_18%_55%,rgba(255,90,31,0.16),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_80%_45%,rgba(34,184,214,0.2),transparent_62%)]" />
        <div className="bz-grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />
      </div>

      {/* ── Escena 3D ─────────────────────────────────────────────────────── */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {sceneOn && (
          <AirflowCanvas progress={scrollYProgress} labels={labelsRef} className="bz-scene-in absolute inset-0" />
        )}
        {/* Velo para que el titular siempre gane al flujo de partículas */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#060B12_0%,rgba(6,11,18,0.78)_26%,rgba(6,11,18,0.1)_50%,transparent_68%)] max-md:bg-[linear-gradient(180deg,#060B12_0%,rgba(6,11,18,0.85)_45%,rgba(6,11,18,0.1)_70%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#060B12] to-transparent" />

        {/* Anotaciones técnicas que siguen a la escena */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          {ETIQUETAS.map((e, i) => (
            <div
              key={e.titulo}
              ref={(el) => {
                labelsRef.current[i] = el;
              }}
              className="bz-label absolute left-0 top-0 will-change-transform"
              style={{ animationDelay: `${1.6 + i * 0.25}s` }}
            >
              <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#060B12]/60 py-1.5 pl-2 pr-3.5 backdrop-blur-md">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${i === 0 ? 'bg-[#ff7a3d] shadow-[0_0_10px_#ff7a3d]' : 'bg-[#5FD3EB] shadow-[0_0_10px_#5FD3EB]'}`}
                />
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/90">
                  {e.titulo}
                </span>
                <span className="font-mono text-[10.5px] tracking-wide text-white/50">{e.dato}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <motion.div aria-hidden="true" style={{ opacity: veil }} className="pointer-events-none absolute inset-0 z-10 bg-[#060B12]" />

      {/* ── Contenido ─────────────────────────────────────────────────────── */}
      <motion.div style={{ y: textY, opacity: textOpacity }} className="container-premium relative z-0">
        <div className="flex min-h-[100svh] flex-col justify-between pb-8 pt-32 lg:pt-36">
          <div className="max-w-[44rem]">
            <p className="bz-rise mb-7 flex items-center gap-3" style={{ animationDelay: '0.1s' }}>
              <span className="h-px w-10 bg-[#22B8D6]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5FD3EB]">
                Distribuidor oficial Breezair · Seeley International
              </span>
            </p>

            <h1
              id="hero-title"
              className="font-display text-[clamp(3.1rem,7.6vw,6.4rem)] font-bold uppercase leading-[0.86] tracking-[-0.015em]"
            >
              <span className="bz-line">
                <span className="bz-line-inner bz-cooldown" style={{ animationDelay: '0.15s, 0.15s' }}>
                  Enfriamiento
                </span>
              </span>
              <span className="bz-line">
                <span className="bz-line-inner bz-cooldown" style={{ animationDelay: '0.27s, 0.35s' }}>
                  evaporativo
                </span>
              </span>
              <span className="bz-line">
                <span className="bz-line-inner bz-cooldown bz-cooldown-chill" style={{ animationDelay: '0.39s, 0.55s' }}>
                  industrial
                </span>
              </span>
            </h1>

            <p
              className="bz-rise mt-7 max-w-xl text-lg leading-relaxed text-slate-300 md:text-xl"
              style={{ animationDelay: '0.6s' }}
            >
              Aire 100 % exterior, filtrado y enfriado por evaporación, con hasta 87 % menos consumo
              eléctrico que el aire acondicionado. Dimensionamos tu nave antes de cotizarla.
            </p>

            <div
              className="bz-rise mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: '0.75s' }}
            >
              <BotonMagnetico
                href="#cotizar"
                onClick={() => trackContactClick('form', 'hero_primary')}
                className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-white px-8 py-4 text-base font-semibold text-[#0A121C] shadow-[0_18px_50px_-14px_rgba(95,211,235,0.65)] transition-colors"
              >
                <span className="absolute inset-0 -translate-x-full bg-[#5FD3EB] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0" />
                <span className="relative">Cotizar mi proyecto</span>
                <svg className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5-5 5M6 12h12" />
                </svg>
              </BotonMagnetico>

              <Link
                href="#calculadora"
                onClick={() => trackContactClick('calculator', 'hero_secondary')}
                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-white/20 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-white/60 hover:bg-white/5"
              >
                Calcular mi ahorro
              </Link>
            </div>

            <p className="bz-rise mt-6 text-sm text-slate-400" style={{ animationDelay: '0.85s' }}>
              Cotización sin costo · o{' '}
              <a
                href={whatsappLink('Hola, vi el sitio de Breezair y quiero información para climatizar mi planta.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick('whatsapp', 'hero')}
                className="font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
              >
                escríbenos por WhatsApp
              </a>
            </p>
          </div>

          {/* ── Regla técnica de cifras ──────────────────────────────────── */}
          <div className="mt-12">
            <dl className="bz-rise grid grid-cols-1 border-t border-white/12 sm:grid-cols-3" style={{ animationDelay: '0.95s' }}>
              {CIFRAS.map((c, i) => (
                <div
                  key={c.label}
                  className={`flex flex-col py-5 sm:py-6 ${i > 0 ? 'border-t border-white/12 sm:border-l sm:border-t-0 sm:pl-8' : ''} ${i < 2 ? 'sm:pr-8' : ''}`}
                >
                  <dt className="order-2 mt-2 text-[15px] font-semibold text-white/85">{c.label}</dt>
                  <dd className="order-1 flex items-baseline gap-1.5">
                    {c.prefijo && (
                      <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-slate-400">{c.prefijo}</span>
                    )}
                    <span className="font-display text-5xl font-bold leading-none tracking-tight text-white tabular lg:text-6xl">
                      <Contador valor={c.valor} decimales={c.decimales} reduce={reduce} />
                    </span>
                    <span className="font-display text-2xl font-semibold text-[#5FD3EB]">{c.unidad}</span>
                  </dd>
                  <dd className="order-3 mt-0.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">{c.nota}</dd>
                </div>
              ))}
            </dl>

            <div className="bz-rise hidden items-center gap-3 pt-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-white/40 lg:flex" style={{ animationDelay: '1.4s' }}>
              <span className="relative h-8 w-px overflow-hidden bg-white/15">
                <span className="bz-scrollcue absolute inset-x-0 top-0 h-3 bg-[#5FD3EB]" />
              </span>
              Desliza para ver qué pasa dentro de una nave
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
