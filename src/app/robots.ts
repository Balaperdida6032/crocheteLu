import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard/',
        '/profile/',
        '/api/',
        '/auth/',
        '/logout',
      ],
    },
    sitemap: 'https://crochetelu.com/sitemap.xml',
  }
}
