import Link from 'next/link';
import { RESPONSE_PROMISE } from '@/lib/site';

/**
 * Franja de confianza bajo el hero: las cuatro respuestas a «¿son de fiar?» y,
 * debajo, las empresas que ya operan con Breezair en una marquesina continua.
 *
 * Es un componente de servidor: la marquesina es CSS puro, y la lista se
 * duplica sólo para el bucle visual (la copia lleva aria-hidden).
 *
 * Los nombres y logotipos son los que ya publicaba ClientsBar; misma nota legal:
 * conviene tener la autorización de referencia comercial de cada cliente.
 */

const CONFIANZA = [
  { titulo: 'Distribuidor oficial', detalle: 'Breezair · Seeley International' },
  { titulo: 'Cotización sin costo', detalle: 'Ingeniería de proyecto incluida' },
  { titulo: RESPONSE_PROMISE, detalle: 'Un especialista asignado' },
  { titulo: 'Cobertura nacional', detalle: 'Instalación, refacciones y servicio' },
];

// Como texto y no como logotipo: los PNG disponibles son de color y, en
// silueta blanca sobre fondo oscuro, los circulares (Starbucks) se vuelven un
// disco. Con los logotipos vectoriales autorizados se puede volver a <img>.
const CLIENTES = [
  { name: 'Coca-Cola' },
  { name: 'Ford' },
  { name: 'Bimbo' },
  { name: 'Volkswagen' },
  { name: 'Starbucks' },
  { name: 'Nissan' },
  { name: 'Banorte' },
  { name: 'Walmart de México' },
];

function Lista({ hidden = false }) {
  return (
    <ul className="flex shrink-0 items-center gap-16 pr-16 sm:gap-24 sm:pr-24" aria-hidden={hidden || undefined}>
      {CLIENTES.map((c) => (
        <li key={c.name} className="shrink-0">
          {c.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={c.logo}
              alt={hidden ? '' : c.name}
              loading="lazy"
              className="h-9 w-auto max-w-[150px] object-contain opacity-60 brightness-0 invert transition-opacity duration-300 hover:opacity-100"
            />
          ) : (
            <span className="block whitespace-nowrap font-display text-2xl font-semibold uppercase tracking-wide text-white/45 transition-colors duration-300 hover:text-white">
              {c.name}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function ClientsBand() {
  return (
    <section aria-label="Clientes y garantías" className="relative bg-[#060B12] text-white">
      <div className="container-premium">
        <ul className="grid grid-cols-2 gap-px border-y border-white/10 bg-white/10 lg:grid-cols-4">
          {CONFIANZA.map((c, i) => (
            <li key={c.titulo} className={`bg-[#060B12] py-6 pr-4 ${i % 2 ? 'pl-5' : ''} ${i > 0 ? 'lg:pl-8' : ''}`}>
              <p className="font-semibold leading-snug text-white">{c.titulo}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-slate-500">{c.detalle}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="py-14">
        <div className="container-premium mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5FD3EB]">
            Operaciones que ya trabajan con Breezair
          </p>
          <Link
            href="/blog/caso-exito-walmart-mexico-breezair-enfriamiento-evaporativo"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-white"
          >
            Caso: centro de distribución
            <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5-5 5M6 12h12" />
            </svg>
          </Link>
        </div>

        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="bz-marquee">
            <Lista />
            <Lista hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
