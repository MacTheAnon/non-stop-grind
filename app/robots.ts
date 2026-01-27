import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/admin/', // Don't let Google index your admin panel
    },
    sitemap: 'https://nsgthelabel.com/sitemap.xml',
  };
}