import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/dbConnect';
import Post from '@/models/Post';
import Product from '@/models/Product';
import CommentSection from '@/components/CommentSection';
import mongoose from 'mongoose';

// --- 1. FETCH DATA (Server-Side) ---
async function getData(slug: string) {
  await dbConnect();
  
  // Try to find by Slug first
  let post = await Post.findOne({ slug: slug }).lean();

  // If not found, and it looks like an ID, try finding by ID
  if (!post && mongoose.Types.ObjectId.isValid(slug)) {
    post = await Post.findById(slug).lean();
  }

  if (!post) return null;

  // Fetch a Random "Related Product" for the CTA
  const count = await Product.countDocuments();
  const random = Math.floor(Math.random() * count);
  const featuredProduct = await Product.findOne().skip(random).lean();

  // Serialize MongoDB objects (convert _id/dates to strings) for Next.js
  return { 
    post: JSON.parse(JSON.stringify(post)), 
    featuredProduct: featuredProduct ? JSON.parse(JSON.stringify(featuredProduct)) : null 
  };
}

// --- 2. SEO METADATA GENERATOR ---
export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params; // <--- AWAIT PARAMS HERE
  const data = await getData(params.slug);
  
  if (!data || !data.post) return { title: 'Article Not Found' };

  return {
    title: data.post.title,
    description: data.post.content.substring(0, 160) + '...', // First 160 chars
    openGraph: {
      title: data.post.title,
      description: data.post.content.substring(0, 160) + '...',
      images: data.post.coverImage ? [{ url: data.post.coverImage }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: data.post.title,
      description: data.post.content.substring(0, 160) + '...',
      images: data.post.coverImage ? [data.post.coverImage] : [],
    },
  };
}

// --- 3. PAGE COMPONENT ---
export default async function SinglePostPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params; // <--- AWAIT PARAMS HERE
  const data = await getData(params.slug);

  if (!data) return notFound();

  const { post, featuredProduct } = data;

  return (
    <article className="max-w-4xl mx-auto pt-4 md:pt-10 px-4">
      
      {/* NAV BACK */}
      <Link 
        href="/blog"
        className="text-gray-500 hover:text-white text-xs font-bold tracking-widest uppercase mb-8 flex items-center gap-2 transition inline-block"
      >
        ← Back to Feed
      </Link>

      {/* HEADER SECTION */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <span className="inline-block px-3 py-1 bg-gray-800 text-primary border border-gray-700 text-[10px] font-bold tracking-widest uppercase rounded-full mb-4">
          {post.category || 'Editorial'}
        </span>
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-black leading-tight mb-6 text-white">
          {post.title}
        </h1>
        <div className="flex justify-center items-center gap-4 text-xs md:text-sm text-gray-400 font-mono border-t border-b border-gray-800 py-4">
          <span>By Kaleb McIntosh</span>
          <span>•</span>
          <span>{new Date(post.createdAt).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* COVER IMAGE */}
      {post.coverImage && (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden mb-12 border border-gray-800 shadow-2xl">
          <Image 
            src={post.coverImage} 
            alt={post.title} 
            fill
            className="object-cover"
          />
        </div>
      )}

      {/* ARTICLE CONTENT */}
      <div className="prose prose-invert prose-lg md:prose-xl max-w-2xl mx-auto text-gray-300 leading-relaxed mb-16">
        <p className="whitespace-pre-wrap">{post.content}</p>
      </div>

      {/* --- FEATURE: RELATED PRODUCT (SHOP THE LOOK) --- */}
      {featuredProduct && (
        <div className="max-w-2xl mx-auto mb-16">
          <div className="bg-gradient-to-r from-[#111] to-[#0a0a0a] border border-gray-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 shadow-2xl relative overflow-hidden group">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-900/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            
            <div className="relative w-32 h-32 md:w-40 md:h-40 bg-gray-800 rounded-xl overflow-hidden shrink-0 border border-gray-700">
              {featuredProduct.image ? (
                <Image src={featuredProduct.image} alt={featuredProduct.name} fill className="object-cover group-hover:scale-110 transition duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">NO IMG</div>
              )}
            </div>

            <div className="text-center md:text-left flex-grow">
              <h4 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Support the Movement</h4>
              <h3 className="text-2xl font-black text-white mb-2">{featuredProduct.name}</h3>
              <p className="text-gray-400 text-sm mb-4 line-clamp-2">{featuredProduct.description}</p>
              <Link href="/shop" className="inline-block bg-white text-black font-black uppercase text-sm px-6 py-3 rounded-lg hover:bg-gray-200 transition transform hover:scale-105">
                Cop Now — ${(featuredProduct.price / 100).toFixed(2)}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER AREA */}
      <div className="max-w-2xl mx-auto mt-16 pt-10 border-t border-gray-800">
        <h3 className="text-xl font-bold mb-6 text-white">Discussion</h3>
        <CommentSection postId={post._id} />
      </div>

    </article>
  );
}