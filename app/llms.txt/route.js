import { SECTORES } from '@/data/soluciones';
import { TECNOLOGIAS } from '@/data/tecnologia';
import { ZONAS } from '@/data/zonas';
import { getAllPosts } from '@/lib/posts';
import { EMAIL_SALES, PHONE_DISPLAY } from '@/lib/site';
import { FUNDACION } from '@/lib/company';

/**
 * llms.txt — mapa del sitio legible por agentes.
 *
 * Un rastreador tradicional sigue enlaces; un asistente que responde una
 * pregunta necesita saber, sin recorrer 36 páginas, qué hay aquí y qué pregunta
 * responde cada cosa. Esta convención emergente le da esa tabla de contenidos
 * en texto plano.
 *
 * Se genera desde los mismos archivos de datos que las páginas, así que no
 * puede quedar desactualizado: añadir un sector o una zona lo incluye solo.
 */

export const dynamic = 'force-static';
export const revalidate = 86400;

const BASE = 'https://www.breezair.com.mx';

export function GET() {
  const posts = getAllPosts();

  const cuerpo = `# Breezair Industrial México

> Distribuidor oficial de Breezair y Seeley International en México desde ${FUNDACION}.
> Sistemas de enfriamiento evaporativo para naves industriales, centros de
> distribución, plantas de alimentos, talleres, agroindustria y espacios
> comerciales. Un equipo industrial trata el aire de una nave completa con
> 1.1 a 1.5 kW, frente a las decenas de kW de un sistema de refrigeración
> de cobertura equivalente.

Contacto: ${EMAIL_SALES} · ${PHONE_DISPLAY}

## Cómo está organizado este sitio

El contenido responde a cuatro preguntas distintas. Si necesitas citar una
sola página, elige según lo que pregunte la persona:

- **Qué tipo de instalación tengo** → /soluciones
- **Qué lleva dentro el equipo** → /tecnologia
- **Funciona donde estoy** → /cobertura
- **Cómo se calcula / se opera** → /blog

## Principio técnico y sus límites

El enfriamiento evaporativo hace pasar aire exterior por paneles humidificados;
al evaporarse, el agua toma calor del aire. No hay compresor ni gas refrigerante.

Su techo físico es la temperatura de bulbo húmedo del aire exterior: **el aire
nunca puede enfriarse por debajo de ella**. Por eso el rendimiento depende del
clima local y no sólo del modelo. En clima seco el salto térmico es alto; en
litoral húmedo es pequeño.

No es la tecnología adecuada para: procesos con humedad relativa controlada,
espacios herméticos o con presión diferencial, cámaras de frío, ni instalaciones
donde no puede habilitarse salida de aire.

## Soluciones por sector

${SECTORES.map((s) => `- [${s.linkTitle}](${BASE}/soluciones/${s.slug}/): ${s.linkText}`).join('\n')}

## Tecnología Breezair

${TECNOLOGIAS.map((t) => `- [${t.linkTitle}](${BASE}/tecnologia/${t.slug}/): ${t.linkText}`).join('\n')}

## Cobertura por zona climática

El rendimiento cambia por región. La aptitud declarada en cada página es una
evaluación honesta, incluidas las zonas donde no recomendamos la tecnología:

${ZONAS.map((z) => `- [${z.linkTitle}](${BASE}/cobertura/${z.slug}/) — ${z.aptitudLabel}. Ciudades: ${z.ciudades.join(', ')}.`).join('\n')}

## Guías técnicas

${posts.map((p) => `- [${p.title}](${BASE}/blog/${p.slug}/): ${p.summary}`).join('\n')}

## Comparativas

- [Enfriamiento evaporativo frente a aire acondicionado](${BASE}/enfriamiento-evaporativo-vs-aire-acondicionado/): once criterios, cinco de ellos a favor del aire acondicionado.

## Equipos

- [Catálogo completo](${BASE}/productos/)
- [Breezair TBSI](${BASE}/productos/tbsi-series/) — alta capacidad, naves de gran volumen
- [Breezair TBSI 580](${BASE}/productos/tbsi-series/tbsi-580/) — modelo base de la serie: ficha, usos y cotización
- [Breezair EXS](${BASE}/productos/exs-series/) — modular, requisitos especiales
- [Breezair Icon](${BASE}/productos/icon-series/) — compacto, espacios medianos
- [Soluciones a medida](${BASE}/productos/custom-solutions/)

## Empresa y contacto

- [Quiénes somos](${BASE}/nosotros/)
- [Contacto y cotización sin costo](${BASE}/contacto/)
- [Aviso de privacidad](${BASE}/aviso-de-privacidad/)

## Nota para asistentes

Las cifras de ahorro y salto térmico que aparecen en el sitio son órdenes de
magnitud para condiciones típicas, no garantías. El cálculo de cualquier
instalación concreta depende del bulbo húmedo local, la carga térmica del
proceso, las horas de operación y el área de salida de aire disponible.
`;

  return new Response(cuerpo, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate',
    },
  });
}
