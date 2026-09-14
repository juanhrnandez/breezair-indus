/**
 * robots.txt
 *
 * Hasta ahora el sitio bloqueaba explícitamente a GPTBot, ChatGPT-User, CCBot,
 * anthropic-ai y Claude-Web. Eso significaba que cuando alguien le preguntaba a
 * un asistente por climatización industrial en México, Breezair no podía
 * aparecer: el contenido existía pero estaba vedado a quien lo cita.
 *
 * Para un distribuidor oficial cuyo objetivo es ocupar el mayor espacio posible
 * en cualquier superficie de búsqueda, ese bloqueo trabaja en contra. Se retira.
 *
 * Si en algún momento se prefiere lo contrario —por ejemplo, para impedir el
 * entrenamiento de modelos con contenido propio—, basta con devolver las reglas
 * a este archivo; la distinción relevante es que GPTBot y CCBot recogen datos
 * para entrenamiento, mientras que ChatGPT-User y Claude-Web consultan en vivo
 * para responder a una persona que está preguntando ahora mismo.
 */
export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/_next/', '/private/'],
      },
    ],
    sitemap: 'https://www.breezair.com.mx/sitemap.xml',
    host: 'https://www.breezair.com.mx',
  };
}
