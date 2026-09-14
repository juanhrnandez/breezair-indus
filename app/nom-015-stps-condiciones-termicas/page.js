import Link from 'next/link';
import Image from 'next/image';
import { SECTORES } from '@/data/soluciones';
import { TECNOLOGIAS } from '@/data/tecnologia';
import { ZONAS } from '@/data/zonas';
import { registerSectors, registerTech, registerZonas } from '@/lib/internal-links';
import StructuredData from '@/components/StructuredData';
import RelatedLinks from '@/components/RelatedLinks';
import QuickQuoteForm from '@/components/QuickQuoteForm';
import { PHONE_SCHEMA } from '@/lib/site';

registerSectors(SECTORES);
registerTech(TECNOLOGIAS);
registerZonas(ZONAS);

export const revalidate = 86400;
export const dynamic = 'force-static';

const BASE = 'https://www.breezair.com.mx';
const URL = `${BASE}/nom-015-stps-condiciones-termicas/`;

export const metadata = {
  title: 'NOM-015-STPS y calor en la planta',
  description:
    'Qué obliga la NOM-015-STPS-2001 sobre condiciones térmicas elevadas, cómo se evalúa el estrés térmico y qué cuenta como medida de control en una nave industrial.',
  keywords: [
    'nom-015-stps-2001',
    'condiciones térmicas elevadas trabajo',
    'estrés térmico ocupacional méxico',
    'obligaciones patrón temperatura nave industrial',
    'tgbh índice de calor',
    'medidas de control calor industrial',
  ],
  alternates: { canonical: URL },
  openGraph: {
    title: 'NOM-015-STPS: el calor en la planta es una obligación, no una molestia',
    description:
      'Obligaciones del patrón, cómo se evalúa el estrés térmico y qué cuenta como medida de control.',
    url: URL,
    type: 'article',
    locale: 'es_MX',
  },
  robots: { index: true, follow: true },
};

const OBLIGACIONES = [
  {
    titulo: 'Reconocer, evaluar y controlar',
    texto:
      'El patrón debe identificar dónde hay condiciones térmicas elevadas, medirlas y aplicar medidas de control. No basta con saber que hace calor: hay que documentar la evaluación.',
  },
  {
    titulo: 'Informar a los trabajadores',
    texto:
      'Comunicar los riesgos de la exposición, con constancia documental —circulares, folletos o constancias de capacitación firmadas—.',
  },
  {
    titulo: 'Mantener el registro actualizado',
    texto:
      'Un informe vigente de las condiciones térmicas del centro de trabajo y de las acciones de control implementadas.',
  },
  {
    titulo: 'Capacitar al personal expuesto',
    texto:
      'Instrucción sobre los riesgos, los límites máximos permisibles y las medidas de control aplicables a su puesto.',
  },
  {
    titulo: 'Vigilancia de la salud',
    texto:
      'Exámenes médicos periódicos al personal ocupacionalmente expuesto, según la vigilancia a la salud que corresponda.',
  },
  {
    titulo: 'Señalizar y restringir',
    texto:
      'Marcar y limitar el acceso a las zonas peligrosas por temperaturas extremas.',
  },
  {
    titulo: 'Entregar equipo de protección',
    texto:
      'El EPP que corresponda conforme a la NOM-017-STPS, cuando las medidas de control no bastan por sí solas.',
  },
  {
    titulo: 'Exhibir documentación',
    texto:
      'Poner a disposición de la autoridad los documentos que la norma exige, cuando los requiera.',
  },
];

const JERARQUIA = [
  {
    nivel: 'Primero',
    titulo: 'Controles de ingeniería',
    texto:
      'Actuar sobre el ambiente: ventilación, renovación de aire, enfriamiento, aislamiento de las fuentes de calor radiante. Es el nivel que la norma privilegia porque reduce la exposición de todos, no de uno.',
    destacado: true,
  },
  {
    nivel: 'Después',
    titulo: 'Controles administrativos',
    texto:
      'Rotación de personal, pausas de recuperación, hidratación, ajuste de horarios a las horas menos calurosas. Reducen el tiempo de exposición, no la condición.',
  },
  {
    nivel: 'Por último',
    titulo: 'Equipo de protección personal',
    texto:
      'Es el último recurso, no el primero. Y en ambientes calurosos el EPP suele agravar el problema: impide que el cuerpo disipe calor.',
  },
];

const FAQS = [
  {
    q: '¿Qué es la NOM-015-STPS-2001?',
    a: 'Es la Norma Oficial Mexicana sobre condiciones térmicas elevadas o abatidas en los centros de trabajo. Establece las condiciones de seguridad e higiene, los niveles máximos permisibles y los tiempos de exposición a condiciones térmicas extremas capaces de alterar la salud del trabajador.',
  },
  {
    q: '¿Cuándo se considera que hay condiciones térmicas elevadas?',
    a: 'Cuando el ambiente de trabajo puede llevar la temperatura corporal del trabajador por encima del límite saludable, que la norma sitúa en 38 °C. El indicador que se usa para evaluarlo no es la temperatura del termómetro sino el índice TGBH —temperatura de globo bulbo húmedo—, que combina temperatura, humedad y calor radiante.',
  },
  {
    q: '¿Por qué se mide con TGBH y no con la temperatura ambiente?',
    a: 'Porque el riesgo no depende sólo de cuántos grados marca el termómetro. Una nave a 32 °C con humedad alta y radiación de horno es más peligrosa que una a 36 °C seca y ventilada: el cuerpo disipa calor por evaporación del sudor, y la humedad se lo impide. El TGBH captura las tres variables.',
  },
  {
    q: '¿Los límites dependen del tipo de trabajo?',
    a: 'Sí. La norma clasifica el régimen de trabajo en ligero, moderado y pesado, y los límites máximos permisibles de exposición se fijan en función de ese régimen y del tiempo de exposición. Un mismo TGBH puede ser admisible para trabajo ligero y estar fuera de límite para trabajo pesado.',
  },
  {
    q: '¿El enfriamiento evaporativo cuenta como medida de control?',
    a: 'Es un control de ingeniería, que es el nivel que la jerarquía de control privilegia: actúa sobre el ambiente y reduce la exposición de todo el personal del área, no de un individuo. Reduce la temperatura del aire y aporta renovación continua, que es lo que permite que el cuerpo siga disipando calor. Lo que no hace es sustituir la evaluación: la medición y el registro siguen siendo obligación del patrón.',
  },
  {
    q: '¿Basta con instalar equipos para cumplir la norma?',
    a: 'No. La norma exige reconocimiento, evaluación, control, información, capacitación, vigilancia de la salud y documentación. El equipo cubre la parte de control; el resto es un programa. Cualquier proveedor que prometa «cumplimiento NOM-015» sólo con vender equipo está simplificando de más.',
  },
];

export default function NormaPage() {
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'NOM-015-STPS-2001: el calor en la planta es una obligación, no una molestia',
      description: metadata.description,
      inLanguage: 'es-MX',
      url: URL,
      author: { '@type': 'Organization', name: 'CG International' },
      publisher: {
        '@type': 'Organization',
        name: 'Breezair Industrial México',
        url: BASE,
        telephone: PHONE_SCHEMA,
      },
      about: {
        '@type': 'Legislation',
        name: 'NOM-015-STPS-2001',
        legislationJurisdiction: 'México',
        alternateName: 'Condiciones térmicas elevadas o abatidas — Condiciones de seguridad e higiene',
      },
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
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${BASE}/` },
        { '@type': 'ListItem', position: 2, name: 'NOM-015-STPS', item: URL },
      ],
    },
  ];

  return (
    <>
      <StructuredData data={schema} />

      <header className="relative overflow-hidden bg-[#0A121C] pt-32 pb-20 text-white">
        <div className="absolute inset-0">
          <Image
            src="/images/breezair-3.jpg"
            alt="Interior de nave industrial con condiciones térmicas elevadas"
            fill
            sizes="100vw"
            className="object-cover opacity-[0.18]"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A121C] via-[#0A121C]/90 to-[#0A121C]/60" />
        </div>

        <div className="container-premium relative z-10">
          <nav aria-label="Ruta de navegación" className="mb-8 flex items-center gap-2 text-sm text-slate-400">
            <Link href="/" className="hover:text-white">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">NOM-015-STPS</span>
          </nav>

          <div className="max-w-4xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-[#22B8D6]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#22B8D6]">
                Normativa · NOM-015-STPS-2001
              </span>
            </div>

            <h1 className="mb-6 font-display text-[clamp(2.25rem,5.2vw,4rem)] font-bold uppercase leading-[1.0] text-white">
              El calor en tu planta no es una molestia.
              <span className="block text-[#5FD3EB]">Es una obligación que se inspecciona.</span>
            </h1>
            <p className="max-w-3xl text-xl leading-relaxed text-slate-300">
              La NOM-015-STPS-2001 regula las condiciones térmicas elevadas en los centros de
              trabajo: qué hay que medir, qué hay que documentar y qué cuenta como medida de
              control. Esto es lo que exige y dónde encaja la climatización.
            </p>
          </div>
        </div>
      </header>

      {/* Qué regula */}
      <section className="bg-white py-20">
        <div className="container-premium">
          <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <div>
              <h2 className="mb-6 font-display text-3xl font-bold uppercase leading-tight text-[#0A121C] md:text-4xl">
                Qué regula exactamente
              </h2>
              <p className="mb-5 text-lg leading-relaxed text-slate-600">
                La norma establece las condiciones de seguridad e higiene, los niveles máximos
                permisibles y los tiempos de exposición a condiciones térmicas extremas que, por sus
                características, tipo de actividad, nivel y frecuencia, sean capaces de alterar la
                salud del trabajador.
              </p>
              <p className="mb-5 text-lg leading-relaxed text-slate-600">
                El umbral que marca es corporal, no ambiental:{' '}
                <strong className="font-semibold text-slate-900">
                  condiciones capaces de llevar la temperatura del cuerpo por encima de 38 °C
                </strong>{' '}
                —o por debajo de 36 °C, en el caso de las abatidas—.
              </p>
              <p className="text-lg leading-relaxed text-slate-600">
                Y para evaluarlo no se usa el termómetro de pared, sino el índice{' '}
                <strong className="font-semibold text-slate-900">TGBH</strong> —temperatura de globo
                bulbo húmedo—, que combina temperatura del aire, humedad y calor radiante. Los
                límites máximos permisibles se fijan según ese índice y el{' '}
                <strong className="font-semibold text-slate-900">régimen de trabajo</strong>:
                ligero, moderado o pesado.
              </p>
            </div>

            <aside className="rounded-2xl border-l-4 border-[#0A4FA0] bg-slate-50 p-7">
              <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0E8FAB]">
                Por qué el termómetro engaña
              </p>
              <p className="leading-relaxed text-slate-700">
                Una nave a <strong>32 °C con humedad alta</strong> y radiación de horno es más
                peligrosa que una a <strong>36 °C seca y ventilada</strong>. El cuerpo se enfría
                evaporando sudor; si el aire ya está cargado de humedad y no se mueve, esa vía se
                cierra.
              </p>
              <p className="mt-4 leading-relaxed text-slate-700">
                Es exactamente la misma física que rige el{' '}
                <Link href="/tecnologia" className="font-semibold text-[#0A4FA0] underline-offset-4 hover:underline">
                  enfriamiento evaporativo
                </Link>
                , sólo que aplicada al cuerpo humano en lugar de al equipo.
              </p>
            </aside>
          </div>
        </div>
      </section>

      {/* Obligaciones */}
      <section className="bg-slate-50 py-20">
        <div className="container-premium">
          <div className="mb-12 max-w-3xl">
            <h2 className="mb-5 font-display text-3xl font-bold uppercase leading-tight text-[#0A121C] md:text-4xl">
              Lo que la norma obliga al patrón
            </h2>
            <p className="text-lg leading-relaxed text-slate-600">
              Ocho obligaciones concretas. Ninguna se cumple sólo comprando equipo, y ninguna se
              cumple sólo con papeles.
            </p>
          </div>

          <ol className="grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-2">
            {OBLIGACIONES.map((o, i) => (
              <li key={o.titulo} className="flex gap-5 bg-white p-7">
                <span className="font-mono text-sm font-bold text-[#0A4FA0]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="mb-1.5 font-semibold text-slate-900">{o.titulo}</p>
                  <p className="leading-relaxed text-slate-600">{o.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Jerarquía de control */}
      <section className="bg-[#0A121C] py-20 text-white">
        <div className="container-premium">
          <div className="mb-12 max-w-3xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-[#22B8D6]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#22B8D6]">
                Jerarquía de control
              </span>
            </div>
            <h2 className="mb-5 font-display text-3xl font-bold uppercase leading-tight md:text-4xl">
              El orden importa, y casi siempre se invierte
            </h2>
            <p className="text-lg leading-relaxed text-slate-300">
              Lo más común es empezar por el final: repartir garrafones y rotar al personal. Alivia,
              pero no cambia la condición del área — y es el nivel que menos peso tiene ante una
              inspección.
            </p>
          </div>

          <ol className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3">
            {JERARQUIA.map((n) => (
              <li
                key={n.titulo}
                className={`p-8 ${n.destacado ? 'bg-[#11202E]' : 'bg-[#0E1822]'}`}
              >
                <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5FD3EB]">
                  {n.nivel}
                </p>
                <p className="mb-3 font-display text-xl font-bold uppercase text-white">{n.titulo}</p>
                <p className="leading-relaxed text-slate-300">{n.texto}</p>
                {n.destacado && (
                  <p className="mt-5 border-t border-white/10 pt-5 text-sm leading-relaxed text-[#5FD3EB]">
                    Aquí es donde entra el enfriamiento evaporativo: baja la temperatura del aire y
                    aporta renovación continua, que es lo que devuelve al cuerpo la vía de
                    disipación.
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Lo que no hacemos */}
      <section className="bg-white py-20">
        <div className="container-premium">
          <div className="mx-auto max-w-3xl rounded-2xl border-l-4 border-amber-500 bg-amber-50 p-8">
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">
              Lo que no vamos a decirte
            </p>
            <p className="mb-4 text-lg leading-relaxed text-slate-800">
              Que instalar equipos «cumple la NOM-015». No es cierto, y cualquier proveedor que lo
              afirme está simplificando de más.
            </p>
            <p className="leading-relaxed text-slate-700">
              La norma exige reconocimiento, evaluación, control, información, capacitación,
              vigilancia de la salud y documentación. El equipo cubre una parte —la de control de
              ingeniería, que es la de mayor peso—, pero la evaluación del TGBH, el programa y los
              registros son un trabajo que corresponde a tu área de seguridad e higiene o a un
              organismo acreditado.
            </p>
            <p className="mt-4 leading-relaxed text-slate-700">
              Lo que sí hacemos es dimensionar la medida de control: cuánto aire hay que mover,
              adónde dirigirlo y qué salto térmico es alcanzable con el clima de tu localidad.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-20">
        <div className="container-premium">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-10 font-display text-3xl font-bold uppercase leading-tight text-[#0A121C] md:text-4xl">
              Preguntas frecuentes
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg font-semibold text-slate-900 marker:content-['']">
                    {faq.q}
                    <svg
                      className="mt-1 h-5 w-5 shrink-0 text-[#0A4FA0] transition-transform duration-300 group-open:rotate-45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24"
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

      {/* Conversión */}
      <section id="cotizar" className="scroll-mt-24 bg-white py-20">
        <div className="container-premium">
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="mb-6 font-display text-3xl font-bold uppercase leading-tight text-[#0A121C] md:text-4xl">
                ¿Tu área de seguridad ya levantó el hallazgo?
              </h2>
              <p className="mb-8 text-lg leading-relaxed text-slate-600">
                Dinos la superficie y el tipo de proceso y calculamos la medida de control: caudal
                necesario, distribución de equipos y salto térmico alcanzable con los datos
                climáticos de tu localidad. Sin costo.
              </p>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <p className="mb-3 font-semibold text-slate-900">Dónde suele doler más</p>
                <ul className="space-y-2">
                  {['naves-industriales', 'talleres-y-metalmecanica', 'industria-alimentaria'].map((slug) => {
                    const s = SECTORES.find((x) => x.slug === slug);
                    return s ? (
                      <li key={slug}>
                        <Link
                          href={`/soluciones/${slug}`}
                          className="inline-flex items-center gap-2 font-medium text-[#0A4FA0] hover:underline"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                          {s.linkTitle}
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            </div>

            <QuickQuoteForm
              context="nom_015"
              title="Calcular la medida de control"
              subtitle="Un ingeniero dimensiona el caudal y el salto térmico para tu nave."
              prefill={{ message: 'Consulta desde la página de NOM-015-STPS sobre condiciones térmicas elevadas.' }}
            />
          </div>
        </div>
      </section>

      <RelatedLinks
        keys={[
          'sector-naves-industriales',
          'sector-talleres-y-metalmecanica',
          'blog-renovaciones',
          'blog-salida-aire',
          'cobertura',
          'calculadora',
        ]}
        title="Para dimensionar el control"
        subtitle="Cómo se calcula el caudal, por dónde sale el aire y cuánto rinde en tu zona."
      />
    </>
  );
}
