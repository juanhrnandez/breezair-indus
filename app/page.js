import HomeHero from '../components/home/HomeHero'
import ClientsBand from '../components/home/ClientsBand'
import ProcessFlow from '../components/home/ProcessFlow'
import ThermalShift from '../components/home/ThermalShift'
import SeriesShowcase from '../components/home/SeriesShowcase'
import SectorsIndex from '../components/home/SectorsIndex'
import KnowledgeBento from '../components/home/KnowledgeBento'
import SavingsCalculator from '../components/SavingsCalculator'
import Testimonials from '../components/Testimonials'
import LeadSection from '../components/LeadSection'
import { SECTORES } from '../data/soluciones'
import { TECNOLOGIAS } from '../data/tecnologia'
import { ZONAS } from '../data/zonas'
import { registerSectors, registerTech, registerZonas, getLinks } from '../lib/internal-links'
import { PHONE_SCHEMA } from '../lib/site'
import { FUNDACION } from '../lib/company'

registerSectors(SECTORES)
registerTech(TECNOLOGIAS)
registerZonas(ZONAS)

// Configuración para SSG optimizado
export const revalidate = 86400; // Revalidar cada 24 horas
export const dynamic = 'force-static'; // Forzar generación estática

export const metadata = {
  title: 'Breezair México | Soluciones de Enfriamiento Industrial',
  description: 'Breezair Industrial México: Líderes en enfriamiento evaporativo industrial. Ahorro energético hasta 87%, aire 100% exterior filtrado para naves industriales.',
  keywords: [
    'enfriamiento evaporativo',
    'climatización industrial',
    'Breezair México',
    'ahorro energético industrial',
    'sistemas de refrigeración industrial',
    'naves industriales climatización'
  ],
  openGraph: {
    title: 'Breezair Industrial México | Soluciones de Enfriamiento Evaporativo',
    description: 'Líderes en enfriamiento evaporativo industrial. Ahorro energético hasta 87%, aire 100% exterior filtrado.',
    url: 'https://www.breezair.com.mx',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Breezair Industrial México | Soluciones de Enfriamiento Evaporativo',
    description: 'Líderes en enfriamiento evaporativo industrial. Ahorro energético hasta 87%.',
  },
  alternates: {
    canonical: 'https://www.breezair.com.mx/'
  }
}

const products = [
  {
    id: 'tbsi-series',
    title: 'Breezair TBSI',
    summary: 'Unidad robusta para grandes instalaciones industriales con máxima eficiencia energética.',
    series: 'TBSI',
    badge: 'MÁS VENDIDO',
    slug: 'tbsi-series',
    features: [
      'Hasta 87% ahorro energético',
      'Capacidad 18,000-50,000 m³/h',
      'Control automático inteligente'
    ],
    specs: {
      capacity: '50,000 m³/h',
      efficiency: '87%'
    },
  },
  {
    id: 'exs-series',
    title: 'Breezair EXS Series',
    summary: 'Eficiencia y adaptabilidad para procesos industriales exigentes y aplicaciones especializadas.',
    series: 'EXS',
    slug: 'exs-series',
    features: [
      'Diseño modular flexible',
      'Filtración HEPA opcional',
      'Resistente a ambientes corrosivos'
    ],
    specs: {
      capacity: '35,000 m³/h',
      efficiency: '82%'
    },
  },
  {
    id: 'icon-series',
    title: 'Breezair Icon Series',
    summary: 'Diseño compacto con alto rendimiento, ideal para espacios industriales medianos.',
    series: 'ICON',
    badge: 'COMPACTO',
    slug: 'icon-series',
    features: [
      'Instalación simplificada',
      'Bajo mantenimiento',
      'Control remoto WiFi'
    ],
    specs: {
      capacity: '25,000 m³/h',
      efficiency: '78%'
    },
  }
]

export default function Home() {
  // Datos estructurados mejorados para la organización
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "name": "Breezair Industrial México",
    "legalName": "CG International México",
    "url": "https://www.breezair.com.mx",
    "logo": "https://www.breezair.com.mx/images/logo.png",
    "image": "https://www.breezair.com.mx/images/company-photo.jpg",
    "description": "Distribuidor oficial de Breezair en México. Líderes en soluciones de enfriamiento evaporativo industrial con más de 10 años de experiencia.",
    "foundingDate": String(FUNDACION),
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "MX",
      "addressRegion": "México"
    },
    "contactPoint": [
      {
        "@type": "ContactPoint",
        "telephone": PHONE_SCHEMA,
        "contactType": "sales",
        "availableLanguage": ["Spanish"],
        "areaServed": "MX"
      },
      {
        "@type": "ContactPoint",
        "telephone": PHONE_SCHEMA,
        "contactType": "customer service",
        "availableLanguage": ["Spanish"],
        "areaServed": "MX"
      }
    ],
    "sameAs": [
      "https://www.facebook.com/breezair.mx",
      "https://www.linkedin.com/company/breezair-mexico",
      "https://www.instagram.com/breezair_mx"
    ],
  }

  // Datos estructurados del sitio web con breadcrumb
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Breezair Industrial México",
    "alternateName": "Breezair MX",
    "url": "https://www.breezair.com.mx",
    "description": "Soluciones de enfriamiento evaporativo industrial con ahorro energético hasta 87%",
    "inLanguage": "es-MX",
    "publisher": {
      "@type": "Organization",
      "name": "CG International México"
    },
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://www.breezair.com.mx/search?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  }

  // Datos estructurados de productos con especificaciones técnicas
  const productListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Productos Breezair Industrial",
    "description": "Línea completa de sistemas de enfriamiento evaporativo industrial",
    "numberOfItems": products.length,
    "itemListElement": products.map((product, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": product.title,
        "description": product.summary,
        "category": "Equipos de Climatización Industrial",
        "image": {
          "@type": "ImageObject",
          "url": `https://www.breezair.com.mx/images/breezair-product-${index + 1}.jpg`,
          "width": 800,
          "height": 600,
          "caption": product.title
        },
        "brand": {
          "@type": "Brand",
          "name": "Breezair"
        },
        "manufacturer": {
          "@type": "Organization",
          "name": "CG International"
        },
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "name": "Capacidad",
            "value": product.specs.capacity
          },
          {
            "@type": "PropertyValue",
            "name": "Eficiencia Energética",
            "value": product.specs.efficiency
          }
        ],
        "url": `https://www.breezair.com.mx/productos/${product.slug}`
      }
    }))
  }

  // FAQ Schema para mejorar el SEO
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "¿Qué es el enfriamiento evaporativo industrial?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "El enfriamiento evaporativo industrial es un sistema de climatización que utiliza la evaporación del agua para reducir la temperatura del aire, ofreciendo hasta 87% de ahorro energético comparado con sistemas tradicionales."
        }
      },
      {
        "@type": "Question",
        "name": "¿Cuáles son los beneficios de Breezair?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Los sistemas Breezair ofrecen ahorro energético hasta 87%, aire 100% exterior filtrado, bajo costo de mantenimiento y son ideales para naves industriales y espacios de gran volumen."
        }
      }
    ]
  }

  return (
    <div>
      {/* Structured Data optimizado */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productListSchema)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema)
        }}
      />
      
      {/*
        Portada rediseñada. Ritmo de fondos: oscuro (hero, clientes) → claro
        (cómo funciona) → oscuro (simulación) → claro (equipos) → oscuro
        (calculadora) → claro (sectores) → oscuro (testimonios) → claro (guías,
        cotización). Los dos momentos 3D son el hero y la simulación térmica.
      */}
      <HomeHero />
      <ClientsBand />
      <ProcessFlow />
      <ThermalShift />
      <SeriesShowcase products={products} />
      <SavingsCalculator />
      <SectorsIndex
        items={getLinks([
          'sector-naves-industriales',
          'sector-centros-de-distribucion',
          'sector-industria-alimentaria',
          'sector-talleres-y-metalmecanica',
          'sector-agroindustria',
          'sector-espacios-comerciales',
        ])}
      />
      <Testimonials />
      <KnowledgeBento
        comparativa={getLinks(['comparativa'])[0]}
        normativa={getLinks(['normativa'])[0]}
        guias={getLinks(['blog-renovaciones', 'blog-agua', 'blog-nebulizacion'])}
        tecnologia={getLinks(['tec-chillcel-black-opal', 'tec-watermanager', 'tec-magiqtouch'])}
        cobertura={getLinks(['zona-bajio', 'zona-monterrey-y-noreste', 'zona-frontera-norte', 'cobertura'])}
      />
      <LeadSection />
    </div>
  )
}

