export const dynamic = 'force-static'

export default function robots() {
  return {
    rules: [
      // Buscadores tradicionales y bots de IA (GEO): acceso total.
      { userAgent: '*', allow: '/' }
    ],
    sitemap: 'https://greenpop.studio/sitemap.xml',
    host: 'https://greenpop.studio'
  }
}
