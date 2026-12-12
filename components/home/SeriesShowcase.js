'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import Reveal from '../Reveal';

/**
 * Las series, una a la vez y en grande.
 *
 * Una vitrina con el equipo al centro reacciona al cursor como un objeto
 * físico (inclinación y brillo), y el selector cambia de serie sin recargar.
 * Los datos llegan desde la página: aquí no se escribe ninguna cifra nueva.
 */

const MEDIA = {
  'tbsi-series': { src: '/images/breezair-product-4.jpg', w: 1536, h: 1046, max: 'max-w-[560px]' },
  'exs-series': { src: '/images/breezair-product-2.jpg', w: 768, h: 523, max: 'max-w-[520px]' },
  'icon-series': { src: '/images/breezair-product-1.jpg', w: 278, h: 201, max: 'max-w-[300px]' },
};

const EASE = [0.22, 1, 0.36, 1];

function Vitrina({ product }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 140, damping: 18 });
  const glareX = useTransform(mx, [0, 1], ['20%', '80%']);
  const glareY = useTransform(my, [0, 1], ['15%', '85%']);
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.65), transparent 45%)`);
  const media = MEDIA[product.id];

  return (
    <div
      className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-[32px] border border-slate-200 bg-white [perspective:1200px] lg:aspect-auto lg:h-full lg:min-h-[560px]"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
    >
      {/* Marca de agua con el nombre de la serie */}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={product.series}
          aria-hidden="true"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-display text-[clamp(7rem,20vw,17rem)] font-bold uppercase leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(10,79,160,0.22)]"
        >
          {product.series}
        </motion.span>
      </AnimatePresence>

      {/* Anillo técnico */}
      <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#0A4FA0]/15" />
      <div aria-hidden="true" className="absolute left-1/2 top-[62%] h-10 w-[55%] -translate-x-1/2 rounded-[100%] bg-[#0A121C]/15 blur-2xl" />

      <motion.div style={{ rotateX: rx, rotateY: ry }} className="relative w-[78%] [transform-style:preserve-3d]">
        <AnimatePresence mode="wait">
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.04, y: -10 }}
            transition={{ duration: 0.55, ease: EASE }}
            className={`relative mx-auto ${media?.max || ''}`}
          >
            {media && (
              <Image
                src={media.src}
                alt={`Equipo ${product.title}`}
                width={media.w}
                height={media.h}
                sizes="(min-width: 1024px) 560px, 80vw"
                className="h-auto w-full"
              />
            )}
          </motion.div>
        </AnimatePresence>
        <motion.div aria-hidden="true" style={{ backgroundImage: glare }} className="pointer-events-none absolute inset-0 mix-blend-soft-light" />
      </motion.div>

      <div className="absolute bottom-5 left-6 font-mono text-[10.5px] uppercase tracking-[0.18em] text-slate-500">
        Breezair · Seeley International
      </div>
    </div>
  );
}

export default function SeriesShowcase({ products }) {
  const [active, setActive] = useState(0);
  const product = products[active];

  return (
    <section aria-labelledby="series-title" className="relative bg-[#F4F7FA] py-24 lg:py-32">
      <div className="container-premium">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:mb-16 lg:flex-row lg:items-end">
          <Reveal>
            <p className="mb-5 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0A4FA0]">
              <span className="h-px w-10 bg-[#0A4FA0]" />
              Equipos
            </p>
            <h2 id="series-title" className="font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold uppercase leading-[0.92] text-[#0A121C]">
              Enfriadores evaporativos Breezair
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/productos"
              className="group inline-flex items-center gap-2 rounded-full border border-[#0A121C]/15 px-6 py-3 text-sm font-semibold text-[#0A121C] transition-colors hover:border-[#0A121C] hover:bg-[#0A121C] hover:text-white"
            >
              Ver el catálogo completo
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </Reveal>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Vitrina product={product} />
          </div>

          <div className="flex flex-col lg:col-span-5">
            {/* Selector */}
            <div role="tablist" aria-label="Series Breezair" className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-1.5 shadow-[0_1px_2px_rgba(10,18,28,0.06)]">
              {products.map((p, i) => (
                <button
                  key={p.id}
                  role="tab"
                  type="button"
                  id={`tab-${p.id}`}
                  aria-selected={i === active}
                  aria-controls="panel-serie"
                  onClick={() => setActive(i)}
                  className={`relative rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                    i === active ? 'text-white' : 'text-slate-600 hover:text-[#0A121C]'
                  }`}
                >
                  {i === active && (
                    <motion.span
                      layoutId="serie-activa"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#0A121C]"
                    />
                  )}
                  <span className="relative font-display text-lg uppercase tracking-wide">{p.series}</span>
                </button>
              ))}
            </div>

            <div id="panel-serie" role="tabpanel" aria-labelledby={`tab-${product.id}`} className="relative mt-8 flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-4xl font-bold uppercase leading-none text-[#0A121C]">{product.title}</h3>
                    {product.badge && (
                      <span className="rounded-full bg-[#E3F7FB] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0E8FAB]">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 text-lg leading-relaxed text-slate-600">{product.summary}</p>

                  <dl className="mt-8 grid grid-cols-2 border-y border-slate-200">
                    <div className="py-5 pr-4">
                      <dt className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">Caudal hasta</dt>
                      <dd className="mt-1 font-display text-3xl font-bold text-[#0A121C] tabular">{product.specs.capacity}</dd>
                    </div>
                    <div className="border-l border-slate-200 py-5 pl-5">
                      <dt className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">Ahorro energético</dt>
                      <dd className="mt-1 font-display text-3xl font-bold text-[#0A4FA0] tabular">hasta {product.specs.efficiency}</dd>
                    </div>
                  </dl>

                  <ul className="mt-6 space-y-3">
                    {product.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-[15px] text-slate-700">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22B8D6]" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/productos/${product.slug}`}
                      className="group inline-flex items-center gap-2 rounded-full bg-[#0A4FA0] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_32px_-10px_rgba(10,79,160,0.6)] transition-colors hover:bg-[#073A78]"
                    >
                      Ver {product.title}
                      <span className="transition-transform group-hover:translate-x-1">→</span>
                    </Link>
                    {product.id === 'tbsi-series' && (
                      <Link href="/productos/tbsi-series/tbsi-580" className="text-sm font-semibold text-[#0A4FA0] underline decoration-[#0A4FA0]/30 underline-offset-4 hover:decoration-[#0A4FA0]">
                        Ficha del modelo TBSI 580
                      </Link>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
