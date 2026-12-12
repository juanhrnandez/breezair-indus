import Link from 'next/link';
import Image from 'next/image';
import StructuredData from '@/components/StructuredData';
import RelatedLinks from '@/components/RelatedLinks';
import QuickQuoteForm from '@/components/QuickQuoteForm';
import { SECTORES } from '@/data/soluciones';
import { TECNOLOGIAS } from '@/data/tecnologia';
import { ZONAS } from '@/data/zonas';
import { registerSectors, registerTech, registerZonas } from '@/lib/internal-links';

registerSectors(SECTORES);
registerTech(TECNOLOGIAS);
registerZonas(ZONAS);

export const revalidate = 86400;
export const dynamic = 'force-static';

const BASE = 'https://www.breezair.com.mx';
const URL = `${BASE}/productos/tbsi-series/tbsi-580/`;

/**
 * Página del modelo TBSI 580.
 *
 * Cifras: sólo las de las fichas públicas de Seeley International (versiones
 * EU, SA y México). Donde las versiones difieren se muestran las dos con su
 * base, no se elige una. Lo que las fichas no publican (curva de caudal contra
 * presión estática, ruido, consumo de agua, peso de la unidad sin tarima) NO se
 * inventa: la página invita a pedir la ficha completa.
 * Sin precios: la cotización se hace por proyecto.
 */

const TITLE = 'Breezair TBSI 580: enfriador evaporativo';
const DESCRIPTION =
  'Breezair TBSI 580: enfriador evaporativo axial con motor inverter, 1,500 W y 10,000 cfm (≈17,000 m³/h). Ficha, usos y cotización con el distribuidor oficial.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'breezair tbsi 580',
    'tbsi 580',
    'tbsi 5800',
    'breezair tbsi',
    'enfriador evaporativo axial inverter',
    'ficha técnica tbsi 580',
    'enfriador evaporativo industrial breezair',
  ],
  alternates: { canonical: URL },
  openGraph: {
    title: 'Breezair TBSI 580: ficha técnica y aplicaciones',
    description: DESCRIPTION,
    url: URL,
    type: 'website',
    locale: 'es_MX',
    siteName: 'Breezair Industrial México',
  },
  robots: { index: true, follow: true },
};

const SPECS = [
  { label: 'Caudal de aire (ficha EE. UU. / México)', value: '10,000 cfm ≈ 16,990 m³/h', note: 'Valor «industry standard»; la ficha no indica la presión estática.' },
  { label: 'Caudal de aire (ficha Europa)', value: '10,910 m³/h a 80 Pa', note: 'Medido a presión estática de 80 Pa.' },
  { label: 'Capacidad de enfriamiento', value: '62,700 BTU/h ≈ 18.4 kW', note: 'Según AS2913-2000, a 38 °C bulbo seco y 21 °C bulbo húmedo.' },
  { label: 'Consumo de potencia', value: '1,500 W', note: 'Motor inverter de velocidad variable Invertair™ de 950 W, según la ficha de México.' },
  { label: 'Alimentación (México)', value: '200–240 V / 60 Hz', note: 'Según la página del modelo para México.' },
  { label: 'Dimensiones de envío con tarima', value: '1,150 × 1,150 × 902 mm', note: 'No son las dimensiones de la unidad instalada.' },
  { label: 'Peso en operación', value: '94 kg (201 lb ≈ 91 kg)', note: 'Ficha Europa / ficha SA; las dos versiones difieren ligeramente.' },
  { label: 'Medio evaporativo', value: 'Chillcel® Black Opal™ Mini-Cell', note: 'Eficiencia de saturación declarada por Seeley: 91.5 %.' },
  { label: 'Gabinete', value: 'Prematuf™', note: 'Polímero resistente a la intemperie y a la corrosión.' },
  { label: 'Control', value: 'MagIQtouch™ cableado', note: 'Hasta 60 equipos por red; interfaz BMS opcional.' },
];

const FAQS = [
  {
    q: '¿Qué es el Breezair TBSI 580?',
    a: 'Es un enfriador evaporativo con ventilador axial y motor inverter de velocidad variable, fabricado por Seeley International. Enfría el aire exterior haciéndolo pasar por paneles Chillcel® humedecidos y lo entrega por ducto o directo al espacio. CG International es su distribuidor oficial en México.',
  },
  {
    q: '¿Cuánto aire mueve un TBSI 580?',
    a: 'La ficha de EE. UU. y México indica 10,000 cfm (unos 16,990 m³/h) y la ficha europea 10,910 m³/h a 80 Pa. Las dos cifras no se miden igual: el caudal real depende de la presión estática del ducto, así que el cálculo definitivo lo hace un ingeniero con la instalación.',
  },
  {
    q: '¿Cuánta electricidad consume?',
    a: 'La ficha declara 1,500 W de consumo de potencia. Es el orden de magnitud de un equipo doméstico pequeño frente a las decenas de kilowatts de un sistema de refrigeración que tratara el mismo caudal. El ahorro real depende de la instalación y se estima con la calculadora o con un ingeniero.',
  },
  {
    q: '¿Para qué instalaciones sirve?',
    a: 'Para espacios donde el calor se resuelve renovando aire: naves industriales, bodegas y centros de distribución, talleres y áreas de soldadura, y espacios comerciales o deportivos con buena salida de aire. No sirve donde se exige humedad relativa controlada, como cuartos limpios.',
  },
  {
    q: '¿Funciona en climas húmedos?',
    a: 'Rinde menos. El enfriamiento evaporativo depende de que el aire exterior pueda absorber humedad, así que el salto térmico se reduce en costa y zonas húmedas. La página de cobertura explica cómo cambia el rendimiento por zona climática.',
  },
  {
    q: '¿Cuántos equipos necesito para mi nave?',
    a: 'Depende de las renovaciones por hora que pida el calor interno, del volumen de la nave y del área de salida de aire disponible. No existe una cifra por metro cuadrado válida para todos los casos; con las dimensiones de tu espacio un ingeniero calcula el número de equipos sin costo.',
  },
  {
    q: '¿Dónde descargo la ficha técnica oficial?',
    a: 'Seeley publica los folletos y manuales del modelo en su sitio. También puedes pedirnos la ficha completa y la curva de caudal contra presión estática para tu proyecto, y te la enviamos con la cotización.',
  },
];

const DOCS = [
  { label: 'Folleto TBSI en español (Seeley)', href: 'https://www.seeleyinternational.com/sa/artefact/23912/' },
  { label: 'Manual de instalación TBQ / TBQi / TBS / TBSi (Seeley, inglés)', href: 'https://www.seeleyinternational.com/sa/artefact/breezair-evap-tbq-tbqi-tbs-tbsi-install-manual-english/' },
  { label: 'Manual del usuario (Seeley, inglés)', href: 'https://www.seeleyinternational.com/sa/artefact/breezair-evap-tbq-tbqi-tbs-tbsi-owner-manual-english/' },
];

export default function Tbsi580Page() {
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Breezair TBSI 580',
      description: DESCRIPTION,
      brand: { '@type': 'Brand', name: 'Breezair' },
      manufacturer: { '@type': 'Organization', name: 'Seeley International' },
      category: 'Enfriadores evaporativos industriales',
      image: `${BASE}/images/breezair-product-1.jpg`,
      url: URL,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'Productos', item: `${BASE}/productos/` },
        { '@type': 'ListItem', position: 3, name: 'Serie TBSI', item: `${BASE}/productos/tbsi-series/` },
        { '@type': 'ListItem', position: 4, name: 'TBSI 580', item: URL },
      ],
    },
  ];

  return (
    <>
      <StructuredData data={schema} />

      <header className="relative overflow-hidden bg-slate-900 pt-32 pb-20 text-white">
        <div className="absolute inset-0">
          <Image
            src="/images/breezair-product-1.jpg"
            alt="Enfriador evaporativo Breezair TBSI instalado en cubierta"
            fill
            sizes="100vw"
            className="object-cover opacity-25"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-blue-900/80" />
        </div>

        <div className="container-premium relative z-10">
          <nav aria-label="Ruta de navegación" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-blue-200">
            <Link href="/" className="hover:text-white">Inicio</Link>
            <span aria-hidden="true">/</span>
            <Link href="/productos" className="hover:text-white">Productos</Link>
            <span aria-hidden="true">/</span>
            <Link href="/productos/tbsi-series" className="hover:text-white">Serie TBSI</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">TBSI 580</span>
          </nav>

          <div className="max-w-4xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-cyan-300">
              Distribuidor oficial de Seeley International en México
            </p>
            <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
              Breezair TBSI 580: enfriador evaporativo axial con motor inverter
            </h1>
            <p className="max-w-3xl text-xl leading-relaxed text-blue-100">
              Mueve unos 17,000 m³/h de aire exterior enfriado por evaporación con 1,500 W de consumo.
              Es el equipo base de nuestros proyectos en naves, bodegas y talleres.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link href="#cotizar" className="btn-premium btn-premium-primary btn-premium-lg">
                Cotizar mi proyecto
              </Link>
              <Link
                href="/#calculadora"
                className="btn-premium btn-premium-lg border-2 border-white bg-white/10 text-white backdrop-blur-md hover:bg-white hover:text-blue-700"
              >
                Calcular mi ahorro
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="bg-white py-20">
        <div className="container-premium">
          <div className="mb-10 max-w-3xl">
            <h2 className="mb-4 text-3xl font-bold leading-tight text-slate-800 md:text-4xl">
              Especificaciones del TBSI 580
            </h2>
            <p className="text-lg leading-relaxed text-slate-600">
              Datos de las fichas públicas del fabricante. Donde la versión de Europa y la de EE. UU. y México
              difieren, mostramos las dos con su base de medición.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Especificaciones técnicas del Breezair TBSI 580</caption>
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Característica</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Valor</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Base / nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {SPECS.map((s) => (
                  <tr key={s.label}>
                    <th scope="row" className="px-5 py-4 font-semibold text-slate-800">{s.label}</th>
                    <td className="px-5 py-4 font-semibold text-blue-700">{s.value}</td>
                    <td className="px-5 py-4 text-slate-600">{s.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate-500">
            Especificaciones sujetas a cambio por el fabricante. La curva de caudal contra presión estática, el
            nivel de ruido y el consumo de agua no aparecen en las fichas públicas: pídenos la ficha completa
            con tu cotización.
          </p>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <p className="mb-3 font-bold text-slate-800">Documentación oficial del fabricante</p>
            <ul className="space-y-2">
              {DOCS.map((d) => (
                <li key={d.href}>
                  <a
                    href={d.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {d.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-20">
        <div className="container-premium">
          <div className="mb-12 max-w-3xl">
            <h2 className="mb-6 text-3xl font-bold leading-tight text-slate-800 md:text-4xl">
              Qué lo distingue de un enfriador evaporativo convencional
            </h2>
            <p className="text-lg leading-relaxed text-slate-600">
              Un enfriador evaporativo no usa compresor ni refrigerante: enfría el aire exterior al hacerlo
              pasar por paneles húmedos. El TBSI 580 añade tres piezas que definen su comportamiento en una
              instalación industrial.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <h3 className="mb-2 text-lg font-bold text-slate-800">Ventilador axial con motor inverter</h3>
              <p className="leading-relaxed text-slate-600">
                La velocidad variable permite ajustar el caudal a la carga térmica del día en lugar de operar
                siempre al máximo, y con ello ajustar el consumo eléctrico.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <h3 className="mb-2 text-lg font-bold text-slate-800">Paneles Chillcel® Black Opal™ Mini-Cell</h3>
              <p className="leading-relaxed text-slate-600">
                Es donde ocurre el enfriamiento. Su celda pequeña aumenta la superficie húmeda que encuentra el
                aire. <Link href="/tecnologia/chillcel-black-opal" className="font-medium text-blue-600 hover:underline">Cómo funcionan los paneles Chillcel</Link>.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-7">
              <h3 className="mb-2 text-lg font-bold text-slate-800">Control MagIQtouch™ y gestión de agua</h3>
              <p className="leading-relaxed text-slate-600">
                Programación semanal, sensores opcionales y gestión de purga del agua.{' '}
                <Link href="/tecnologia/magiqtouch" className="font-medium text-blue-600 hover:underline">Ver MagIQtouch</Link>{' '}
                y{' '}
                <Link href="/tecnologia/watermanager" className="font-medium text-blue-600 hover:underline">WaterManager</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-premium">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="mb-6 text-3xl font-bold leading-tight text-slate-800 md:text-4xl">
                Dónde se instala
              </h2>
              <ul className="space-y-4 text-lg leading-relaxed text-slate-600">
                <li>
                  <Link href="/soluciones/naves-industriales" className="font-semibold text-blue-600 hover:underline">Naves industriales y fábricas</Link>
                  : barrido continuo del calor de procesos, motores y personal.
                </li>
                <li>
                  <Link href="/soluciones/centros-de-distribucion" className="font-semibold text-blue-600 hover:underline">Bodegas, almacenes y centros de distribución</Link>
                  : los portones abiertos no penalizan al sistema.
                </li>
                <li>
                  <Link href="/soluciones/talleres-y-metalmecanica" className="font-semibold text-blue-600 hover:underline">Talleres y soldadura</Link>
                  : aire exterior que ayuda a sacar humos y calor radiante.
                </li>
                <li>
                  <Link href="/soluciones/espacios-comerciales" className="font-semibold text-blue-600 hover:underline">Espacios comerciales y deportivos</Link>
                  {' '}con buena salida de aire.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-900 p-8 text-white">
              <h2 className="mb-4 text-2xl font-bold">Cuándo no es la solución</h2>
              <ul className="space-y-3 leading-relaxed text-slate-300">
                <li>Cuartos limpios, farmacéutica o procesos con humedad relativa controlada: el evaporativo aporta humedad.</li>
                <li>Espacios sellados sin salida de aire: sin área de salida el equipo no rinde.</li>
                <li>Zonas muy húmedas, donde el salto térmico es menor.</li>
              </ul>
              <p className="mt-5 text-sm text-slate-400">
                Para el cálculo del caudal y de la salida de aire, consulta{' '}
                <Link href="/blog/renovaciones-de-aire-nave-industrial-como-calcular" className="underline hover:text-white">cómo calcular las renovaciones de aire</Link>{' '}
                y{' '}
                <Link href="/blog/salida-de-aire-error-diseno-enfriamiento-evaporativo" className="underline hover:text-white">el error de la salida de aire</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-20">
        <div className="container-premium">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-10 text-3xl font-bold leading-tight text-slate-800 md:text-4xl">
              Preguntas frecuentes sobre el TBSI 580
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg font-bold text-slate-800 marker:content-['']">
                    {faq.q}
                    <svg
                      className="mt-1 h-5 w-5 shrink-0 text-blue-600 transition-transform duration-300 group-open:rotate-45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                  </summary>
                  <p className="mt-4 leading-relaxed text-slate-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="cotizar" className="bg-white py-20 scroll-mt-24">
        <div className="container-premium">
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="mb-6 text-3xl font-bold leading-tight text-slate-800 md:text-4xl">
                ¿Cuántos TBSI 580 necesita tu instalación?
              </h2>
              <p className="text-lg leading-relaxed text-slate-600">
                Dinos el tamaño del espacio y un ingeniero calcula la carga térmica, el número de equipos y el
                ahorro estimado. Cotización sin costo y sin compromiso.
              </p>
            </div>
            <QuickQuoteForm
              context="producto_tbsi-580"
              title="Cotiza el TBSI 580"
              subtitle="Dos preguntas y recibes una propuesta dimensionada para tu instalación."
              prefill={{
                sector: 'TBSI 580',
                message: 'Solicitud desde la página del modelo Breezair TBSI 580.',
              }}
            />
          </div>
        </div>
      </section>

      <RelatedLinks
        keys={['producto-tbsi', 'cobertura', 'comparativa', 'tec-prematuf', 'blog-renovaciones', 'calculadora']}
        title="Recursos relacionados"
        subtitle="Cobertura por zona climática, comparativas y guías de dimensionamiento."
      />
    </>
  );
}
