import './globals.css'
import Chrome from '../components/Chrome'
import Analytics from '../components/Analytics'

export const metadata = {
  metadataBase: new URL('https://greenpop.studio'),
  title: {
    default: 'Greenpop Studio — Webs y apps que venden',
    template: '%s — Greenpop Studio'
  },
  description:
    'Estudio de productos digitales en Venezuela y Latam. Diseñamos y desarrollamos landing pages, webs corporativas, tiendas online y apps que se ven premium y están hechas para vender. Pixel-Perfect. Motion-Ready.',
  keywords: [
    'diseño web Venezuela', 'desarrollo web Latam', 'landing page', 'tienda online',
    'web corporativa', 'app móvil', 'diseño UX UI', 'páginas que venden', 'Greenpop Studio',
    'SEO', 'GEO', 'optimización para buscadores de IA', 'analítica web', 'mapas de calor', 'Google Analytics'
  ],
  authors: [{ name: 'José Mobresú' }],
  creator: 'Greenpop Studio',
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg' },
  verification: { google: 'PdarPUMzn-8A08IDWPCXlpK4IWO9ar2WOvSYucTpuGQ' },
  openGraph: {
    type: 'website',
    siteName: 'Greenpop Studio',
    title: 'Greenpop Studio — Webs y apps que venden',
    description: 'Diseño y desarrollo web premium, hecho para vender. Venezuela & Latam.',
    url: 'https://greenpop.studio',
    locale: 'es_ES',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Greenpop Studio — Webs y apps que venden' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Greenpop Studio — Webs y apps que venden',
    description: 'Diseño y desarrollo web premium, hecho para vender. Venezuela & Latam.',
    images: ['/og.jpg']
  }
}

export const viewport = {
  themeColor: '#0D0D0D'
}

const SERVICES = [
  'Landing pages', 'Webs corporativas', 'Tiendas online', 'Apps móviles',
  'SEO', 'GEO (optimización para buscadores de IA)', 'Analítica web', 'Mapas de calor'
]

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['ProfessionalService', 'Organization'],
      '@id': 'https://greenpop.studio/#org',
      name: 'Greenpop Studio',
      url: 'https://greenpop.studio',
      email: 'mediagreenpop@gmail.com',
      logo: 'https://greenpop.studio/favicon.svg',
      image: 'https://greenpop.studio/og.jpg',
      description:
        'Estudio de productos digitales en Venezuela y Latam. Diseñamos y desarrollamos webs y apps premium, y optimizamos su crecimiento con SEO, GEO (optimización para buscadores de IA), analítica web y mapas de calor.',
      founder: { '@type': 'Person', name: 'José Mobresú' },
      areaServed: ['Venezuela', 'América Latina'],
      slogan: 'Webs y apps que venden. Pixel-Perfect. Motion-Ready.',
      knowsAbout: [
        'Diseño web', 'Desarrollo web', 'Landing pages', 'Tiendas online', 'Apps móviles',
        'SEO', 'GEO', 'Generative Engine Optimization', 'Analítica web', 'Mapas de calor', 'UX/UI'
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Servicios',
        itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } }))
      }
    },
    {
      '@type': 'WebSite',
      '@id': 'https://greenpop.studio/#website',
      url: 'https://greenpop.studio',
      name: 'Greenpop Studio',
      inLanguage: 'es',
      publisher: { '@id': 'https://greenpop.studio/#org' }
    }
  ]
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className="pg">
          <Chrome>{children}</Chrome>
        </div>
        <Analytics />
      </body>
    </html>
  )
}
