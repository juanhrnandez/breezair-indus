'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import Reveal from '../Reveal';

/**
 * Cómo funciona, en un solo diagrama que se dibuja con el scroll.
 *
 * El aire entra caliente (líneas cálidas, desordenadas), cruza el panel donde
 * se evapora el agua, y sale frío y ordenado. Es el mismo relato que el hero,
 * ahora en plano técnico y con los pasos explicados para quien quiere leer.
 */

const HOT_IN = Array.from({ length: 7 }, (_, i) => {
  const y0 = 70 + i * 50;
  const ye = 140 + i * 26.6;
  const s = i % 2 ? 1 : -1;
  return `M 0 ${y0} C 90 ${y0 + 34 * s} 170 ${y0 - 40 * s} 260 ${(y0 + ye) / 2} S 420 ${ye + 10 * s} 470 ${ye}`;
});

const COOL_OUT = Array.from({ length: 7 }, (_, i) => {
  const ys = 168 + i * 17.3;
  const ye = 95 + i * 42;
  return `M 676 ${ys} C 770 ${ys} 820 ${ye} 930 ${ye} S 1090 ${ye - 8} 1200 ${ye}`;
});

const PASOS = [
  {
    n: '01',
    titulo: 'Toma aire exterior',
    texto: 'El equipo aspira aire de fuera. Nunca recircula el aire viciado de la nave.',
  },
  {
    n: '02',
    titulo: 'Lo pasa por paneles Chillcel®',
    texto: 'El agua que empapa los paneles se evapora y absorbe calor del aire. De paso, lo filtra.',
  },
  {
    n: '03',
    titulo: 'Impulsa aire fresco',
    texto: 'Un ventilador lo distribuye en la zona de trabajo con 1.5 kW por equipo TBSI 580.',
  },
  {
    n: '04',
    titulo: 'Expulsa el calor',
    texto: 'El aire caliente sale por ventilas y puertas. Por eso la salida se diseña igual que la entrada.',
    href: '/blog/salida-de-aire-error-diseno-enfriamiento-evaporativo',
    link: 'El error de diseño más caro',
  },
];

export default function ProcessFlow() {
  const diagramRef = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: diagramRef, offset: ['start 0.9', 'center 0.4'] });
  const hot = useTransform(p, [0, 0.45], [0, 1]);
  const cool = useTransform(p, [0.45, 1], [0, 1]);
  const live = useTransform(p, [0.92, 1], [0, 1]);
  const padGlow = useTransform(p, [0.35, 0.55], [0, 1]);

  return (
    <section aria-labelledby="como-funciona-title" className="relative overflow-hidden bg-white py-24 lg:py-32">
      <div className="container-premium">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="mb-5 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0A4FA0]">
              <span className="h-px w-10 bg-[#0A4FA0]" />
              Cómo funciona
            </p>
            <h2
              id="como-funciona-title"
              className="font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold uppercase leading-[0.92] text-[#0A121C]"
            >
              Enfriamiento evaporativo industrial: física simple, ingeniería seria
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <p className="text-lg leading-relaxed text-slate-600">
              El agua, al evaporarse, absorbe calor del aire. Es el mismo principio que te refresca al
              salir de una alberca, llevado a equipos que tratan miles de metros cúbicos por hora.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <Link href="/tecnologia" className="text-[#0A4FA0] underline decoration-[#0A4FA0]/30 underline-offset-4 hover:decoration-[#0A4FA0]">
                Tecnología Breezair
              </Link>
              <Link
                href="/enfriamiento-evaporativo-vs-aire-acondicionado"
                className="text-[#0A4FA0] underline decoration-[#0A4FA0]/30 underline-offset-4 hover:decoration-[#0A4FA0]"
              >
                Evaporativo frente a aire acondicionado
              </Link>
            </div>
          </Reveal>
        </div>

        {/* ── Diagrama ──────────────────────────────────────────────────── */}
        <div ref={diagramRef} className="relative mt-16 lg:mt-20">
          <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-[#F4F7FA] px-2 py-10 sm:px-6 lg:py-14">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  'linear-gradient(#e3e9f0 1px, transparent 1px), linear-gradient(90deg, #e3e9f0 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
            <svg viewBox="0 0 1200 440" className="relative h-auto w-full" role="img" aria-labelledby="diagrama-title">
              <title id="diagrama-title">
                Diagrama: el aire exterior caliente atraviesa paneles húmedos, se enfría por evaporación y un ventilador lo impulsa a la nave
              </title>
              <defs>
                <linearGradient id="bz-hot" x1="0" x2="470" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#ff4a17" />
                  <stop offset="1" stopColor="#ffb347" />
                </linearGradient>
                <linearGradient id="bz-cold" x1="676" x2="1200" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#22B8D6" />
                  <stop offset="1" stopColor="#0A4FA0" />
                </linearGradient>
                <pattern id="bz-flutes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <path d="M0 0 L0 14" stroke="#0A4FA0" strokeOpacity="0.35" strokeWidth="1.2" />
                </pattern>
                <pattern id="bz-flutes-b" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
                  <path d="M0 0 L0 14" stroke="#22B8D6" strokeOpacity="0.4" strokeWidth="1.2" />
                </pattern>
              </defs>

              {/* Aire caliente entrando */}
              {HOT_IN.map((d, i) => (
                <g key={`h${i}`}>
                  <motion.path d={d} fill="none" stroke="url(#bz-hot)" strokeWidth={2.2} strokeLinecap="round" style={{ pathLength: hot }} />
                  <motion.path d={d} fill="none" stroke="#fff" strokeOpacity={0.9} strokeWidth={2.2} strokeLinecap="round" className="bz-dash" style={{ opacity: live }} />
                </g>
              ))}

              {/* Panel Chillcel® */}
              <motion.rect x="455" y="104" width="90" height="232" rx="14" fill="#22B8D6" style={{ opacity: padGlow }} fillOpacity="0.12" />
              <rect x="470" y="120" width="60" height="200" rx="4" fill="#fff" />
              <rect x="470" y="120" width="60" height="200" rx="4" fill="url(#bz-flutes)" />
              <rect x="470" y="120" width="60" height="200" rx="4" fill="url(#bz-flutes-b)" />
              <rect x="470" y="120" width="60" height="200" rx="4" fill="none" stroke="#0A4FA0" strokeWidth="2" />
              <rect x="462" y="106" width="76" height="9" rx="3" fill="#0A4FA0" />
              {[478, 490, 502, 514, 524].map((x, i) => (
                <circle key={x} cx={x} cy={124} r="2.6" fill="#22B8D6" className="bz-drip" style={{ animationDelay: `${i * 0.31}s` }} />
              ))}

              {/* Ventilador */}
              <circle cx="610" cy="220" r="66" fill="#fff" stroke="#0A4FA0" strokeWidth="2" />
              <g className="bz-spin">
                {[0, 72, 144, 216, 288].map((a) => (
                  <path
                    key={a}
                    d="M610 220 C 620 190, 650 178, 662 196 C 650 206, 632 214, 610 220 Z"
                    fill="#0A4FA0"
                    fillOpacity="0.85"
                    transform={`rotate(${a} 610 220)`}
                  />
                ))}
              </g>
              <circle cx="610" cy="220" r="9" fill="#0A121C" />

              {/* Aire frío saliendo */}
              {COOL_OUT.map((d, i) => (
                <g key={`c${i}`}>
                  <motion.path d={d} fill="none" stroke="url(#bz-cold)" strokeWidth={2.2} strokeLinecap="round" style={{ pathLength: cool }} />
                  <motion.path d={d} fill="none" stroke="#fff" strokeOpacity={0.95} strokeWidth={2.2} strokeLinecap="round" className="bz-dash" style={{ opacity: live }} />
                </g>
              ))}
            </svg>

            {/* Rótulos del diagrama */}
            <div className="pointer-events-none absolute inset-0 hidden font-mono text-[11px] font-semibold uppercase tracking-[0.16em] md:block">
              <span className="absolute left-[4%] top-[7%] rounded-full bg-white px-3 py-1.5 text-[#d8461a] shadow-sm">Aire exterior caliente</span>
              <span className="absolute left-[37%] top-[84%] rounded-full bg-white px-3 py-1.5 text-[#0A4FA0] shadow-sm">Chillcel® · evaporación</span>
              <span className="absolute right-[4%] top-[7%] rounded-full bg-white px-3 py-1.5 text-[#0E8FAB] shadow-sm">
                Aire fresco · −8 a −12 °C en clima seco
              </span>
            </div>
          </div>
        </div>

        {/* ── Pasos ─────────────────────────────────────────────────────── */}
        <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((paso, i) => (
            <Reveal as="li" key={paso.n} delay={i * 0.07} className="group bg-white p-7 transition-colors duration-300 hover:bg-[#F4F7FA]">
              <span className="font-mono text-xs font-semibold text-[#22B8D6]">{paso.n}</span>
              <h3 className="mt-3 text-lg font-semibold text-[#0A121C]">{paso.titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{paso.texto}</p>
              {paso.href && (
                <Link href={paso.href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A4FA0] hover:underline">
                  {paso.link} →
                </Link>
              )}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
