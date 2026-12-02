import { getPostSlugs } from '../lib/posts'
import { getProjectSlugs } from '../lib/projects'

export const dynamic = 'force-static'

const BASE = 'https://greenpop.studio'

export default function sitemap() {
  const now = new Date()
  const estaticas = ['', '/audita', '/blog', '/portafolio', '/privacidad', '/terminos', '/cookies']
    .map((p) => ({ url: BASE + p, lastModified: now, changeFrequency: 'monthly', priority: p === '' ? 1 : 0.7 }))

  const posts = getPostSlugs().map((slug) => ({
    url: `${BASE}/blog/${slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.6
  }))

  const proyectos = getProjectSlugs().map((slug) => ({
    url: `${BASE}/proyectos/${slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.6
  }))

  return [...estaticas, ...posts, ...proyectos]
}
