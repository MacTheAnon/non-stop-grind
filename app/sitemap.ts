import { MetadataRoute } from 'next';
import dbConnect from '@/lib/dbConnect';
import Post from '@/models/Post';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://nsgthelabel.com';

  // 1. Static Routes
  const routes = [
    '',
    '/blog',
    '/shop',
    '/videos',
    '/podcast',
    '/events',
    '/submit',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 1,
  }));

  // 2. Dynamic Blog Routes (Fetch from DB)
  await dbConnect();
  const posts = await Post.find({}).select('slug updatedAt').lean();

  const postRoutes = posts.map((post: any) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...routes, ...postRoutes];
}