import Link from 'next/link';
import Reveal from '../Reveal';

/**
 * Índice editorial de sectores.
 *
 * Una fila por tipo de instalación, con el texto ancla del registro de enlaces
 * internos (el mismo en todo el sitio). Al pasar el cursor, la fila se «llena»
 * de tinta de izquierda a derecha: un gesto contundente sin imágenes de relleno.
 */
export default function SectorsIndex({ items }) {
  return (
    <section aria-labelledby="sectores-title" className="relative bg-white py-24 lg:py-32">
      <div className="container-premium">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="mb-5 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0A4FA0]">
              <span className="h-px w-10 bg-[#0A4FA0]" />
              Soluciones por sector
            </p>
            <h2 id="sectores-title" className="font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold uppercase leading-[0.92] text-[#0A121C]">
              El calor no se resuelve igual en cada nave
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <p className="text-lg leading-relaxed text-slate-600">
              Una planta de manufactura, un CEDIS o una granja tienen cargas, horarios y límites
              distintos. Cada página explica el diseño, las cifras y dónde no lo recomendamos.
            </p>
          </Reveal>
        </div>

        <ul className="mt-14 border-t border-slate-200">
          {items.map((item, i) => (
            <Reveal as="li" key={item.href} delay={i * 0.04} y={12} className="border-b border-slate-200">
              <Link
                href={item.href}
                className="group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 overflow-hidden py-7 sm:grid-cols-[4rem_1fr_auto] lg:grid-cols-[5rem_minmax(0,5fr)_minmax(0,4fr)_auto] lg:gap-8 lg:py-9"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-left scale-x-0 bg-[#0A121C] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
                <span className="relative pl-1 font-mono text-xs font-semibold text-[#22B8D6] transition-colors lg:pl-4">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="relative font-display text-[clamp(1.6rem,3.2vw,2.6rem)] font-bold uppercase leading-[0.95] text-[#0A121C] transition-[color,transform] duration-500 group-hover:translate-x-2 group-hover:text-white">
                  {item.title}
                </span>
                <span className="relative hidden text-[15px] leading-relaxed text-slate-600 transition-colors duration-500 group-hover:text-slate-300 lg:block">
                  {item.text}
                </span>
                <span className="relative mr-1 flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 text-[#0A121C] transition-all duration-500 group-hover:-rotate-45 group-hover:border-[#5FD3EB] group-hover:bg-[#5FD3EB] lg:mr-4 lg:h-14 lg:w-14">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5-5 5M6 12h12" />
                  </svg>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-10">
          <Link href="/soluciones" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A4FA0] hover:underline">
            Ver todas las soluciones →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
