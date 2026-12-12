'use client';

import Link from 'next/link';
import Reveal from '../Reveal';

/**
 * Guías antes de cotizar, en retícula tipo bento.
 *
 * Reúne las páginas que el plan SEO quiere empujar desde la portada
 * (comparativa, NOM-015, tecnología, cobertura y guías técnicas). Cada tarjeta
 * tiene un foco de luz que sigue al cursor: se calcula con dos variables CSS,
 * sin re-renderizar React.
 */

function spotlight(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
}

function Card({ children, className = '', dark = false, delay = 0 }) {
  return (
    <Reveal delay={delay} className={className}>
      <div
        onPointerMove={spotlight}
        className={`group relative h-full overflow-hidden rounded-[24px] border p-7 transition-colors duration-300 lg:p-8 ${
          dark ? 'border-white/10 bg-[#0A121C] text-white' : 'border-slate-200 bg-white text-[#0A121C] hover:border-slate-300'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), ${
              dark ? 'rgba(95,211,235,0.16)' : 'rgba(34,184,214,0.12)'
            }, transparent 60%)`,
          }}
        />
        <div className="relative flex h-full flex-col">{children}</div>
      </div>
    </Reveal>
  );
}

function Flecha() {
  return (
    <svg className="h-4 w-4 transition-transform duration-300 group-hover/l:translate-x-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5-5 5M6 12h12" />
    </svg>
  );
}

function Etiqueta({ children, dark }) {
  return (
    <p className={`font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] ${dark ? 'text-[#5FD3EB]' : 'text-[#0A4FA0]'}`}>
      {children}
    </p>
  );
}

export default function KnowledgeBento({ comparativa, normativa, tecnologia = [], cobertura = [], guias = [] }) {
  return (
    <section aria-labelledby="guias-title" className="relative bg-[#F4F7FA] py-24 lg:py-32">
      <div className="container-premium">
        <Reveal className="max-w-3xl">
          <p className="mb-5 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0A4FA0]">
            <span className="h-px w-10 bg-[#0A4FA0]" />
            Antes de cotizar
          </p>
          <h2 id="guias-title" className="font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold uppercase leading-[0.92] text-[#0A121C]">
            Lo que conviene saber de tu caso
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Guías escritas por el distribuidor oficial, con los números y también con los casos en los
            que esta tecnología no conviene.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-6 lg:grid-cols-12">
          {/* Comparativa */}
          {comparativa && (
            <Card dark className="md:col-span-6 lg:col-span-7 lg:row-span-2">
              <Etiqueta dark>Comparativa</Etiqueta>
              <h3 className="mt-4 max-w-lg font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold uppercase leading-[0.95]">
                {comparativa.title}
              </h3>
              <p className="mt-4 max-w-md text-slate-300">{comparativa.text}</p>

              <div className="mt-10 space-y-4 lg:mt-auto lg:pt-12" aria-hidden="true">
                <div>
                  <div className="mb-2 flex justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <span>Aire acondicionado</span>
                    <span>0.040 kW/m²</span>
                  </div>
                  <div className="h-3 rounded-full bg-gradient-to-r from-[#ff7a3d] to-[#e5232b]" />
                </div>
                <div>
                  <div className="mb-2 flex justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <span>Breezair</span>
                    <span>0.006 kW/m²</span>
                  </div>
                  <div className="h-3 w-[15%] rounded-full bg-gradient-to-r from-[#22B8D6] to-[#a8f0ff]" />
                </div>
              </div>

              <Link href={comparativa.href} className="group/l mt-8 inline-flex items-center gap-2 font-semibold text-[#5FD3EB] hover:text-white">
                Leer la comparativa <Flecha />
              </Link>
            </Card>
          )}

          {/* NOM-015 */}
          {normativa && (
            <Card className="md:col-span-3 lg:col-span-5" delay={0.06}>
              <div className="flex items-start justify-between gap-4">
                <Etiqueta>Normativa</Etiqueta>
                <span className="rounded-full border border-[#0A4FA0]/20 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0A4FA0]">TGBH</span>
              </div>
              <h3 className="mt-4 text-2xl font-semibold leading-tight">{normativa.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{normativa.text}</p>
              <Link href={normativa.href} className="group/l mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0A4FA0]">
                Qué exige la NOM-015-STPS <Flecha />
              </Link>
            </Card>
          )}

          {/* Guías técnicas */}
          {guias.length > 0 && (
            <Card className="md:col-span-3 lg:col-span-5" delay={0.1}>
              <Etiqueta>Guías técnicas</Etiqueta>
              <ul className="mt-4 divide-y divide-slate-200">
                {guias.map((g) => (
                  <li key={g.href}>
                    <Link href={g.href} className="group/l flex items-center justify-between gap-4 py-3.5 font-semibold hover:text-[#0A4FA0]">
                      {g.title}
                      <Flecha />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Tecnología */}
          {tecnologia.length > 0 && (
            <Card className="md:col-span-3 lg:col-span-6" delay={0.04}>
              <Etiqueta>Tecnología por dentro</Etiqueta>
              <ul className="mt-4 divide-y divide-slate-200">
                {tecnologia.map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="group/l flex items-start justify-between gap-4 py-4">
                      <span>
                        <span className="block font-semibold group-hover/l:text-[#0A4FA0]">{t.title}</span>
                        <span className="mt-1 block text-sm text-slate-500">{t.text}</span>
                      </span>
                      <span className="mt-1 shrink-0 text-[#0A4FA0]"><Flecha /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Cobertura */}
          {cobertura.length > 0 && (
            <Card className="md:col-span-3 lg:col-span-6" delay={0.08}>
              <Etiqueta>¿Dónde está tu planta?</Etiqueta>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
                El rendimiento depende del clima local. Estas páginas dicen cuánto rinde en cada zona, y
                dónde no lo recomendamos.
              </p>
              {/* Texto ancla completo, el mismo del registro: es señal de posicionamiento */}
              <ul className="mt-4 divide-y divide-slate-200">
                {cobertura.map((z) => (
                  <li key={z.href}>
                    <Link href={z.href} className="group/l flex items-center justify-between gap-4 py-3.5 font-semibold hover:text-[#0A4FA0]">
                      {z.title}
                      <Flecha />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
