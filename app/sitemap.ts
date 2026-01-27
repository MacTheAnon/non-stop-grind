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
  // Select both updatedAt and createdAt as a fallback
  const posts = await Post.find({}).select('slug updatedAt createdAt').lean();

  const postRoutes = posts.map((post: any) => {
    // Safety Check: Use updated date, or created date, or fallback to right now
    const dateStr = post.updatedAt || post.createdAt || new Date();
    let date = new Date(dateStr);
    
    // Double Safety: If date is still invalid, use current time
    if (isNaN(date.getTime())) {
      date = new Date();
    }

    return {
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: date,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    };
  });

  return [...routes, ...postRoutes];
}