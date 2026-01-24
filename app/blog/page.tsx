'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';

interface BlogPost {
  _id: string;
  title: string;
  content: string;
  category: string;
  slug: string;
  createdAt: string;
  coverImage?: string; // Added optional image for professional look
}

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/posts')
      .then((res) => {
        setPosts(res.data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Separate the first post (Hero) from the rest
  const heroPost = posts[0];
  const gridPosts = posts.slice(1);

  return (
    <div className="space-y-12">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-800 pb-6">
        <div>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
            The <span className="text-nsg-red">Wire</span>
          </h1>
          <p className="text-gray-400 mt-2 text-sm md:text-base max-w-md">
            Daily culture, music reviews, and industry editorials from Non Stop Grind.
          </p>
        </div>
      </div>
      
      {loading && <div className="text-center py-20 text-gray-500 animate-pulse">Loading the latest...</div>}

      {!loading && posts.length === 0 && (
         <div className="p-10 border border-gray-800 rounded-xl bg-gray-900/50 text-center">
           <h2 className="text-xl font-bold">No articles yet.</h2>
           <p className="text-gray-400">The editorial team is cooking. Check back soon.</p>
         </div>
      )}

      {/* HERO POST (Latest Article) */}
      {!loading && heroPost && (
        <Link href={`/blog/${heroPost.slug}`} className="group block relative aspect-[4/3] md:aspect-[21/9] overflow-hidden rounded-2xl border border-gray-800">
          {/* Background Image or Gradient Fallback */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent z-10" />
          {heroPost.coverImage ? (
            <img 
              src={heroPost.coverImage} 
              alt={heroPost.title} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gray-900" />
          )}
          
          <div className="absolute bottom-0 left-0 z-20 p-6 md:p-10 w-full md:max-w-3xl">
            <span className="inline-block px-3 py-1 bg-nsg-red text-white text-[10px] font-bold tracking-widest uppercase rounded mb-3">
              {heroPost.category || 'Featured'}
            </span>
            <h2 className="text-3xl md:text-5xl font-black leading-tight group-hover:text-gray-200 transition">
              {heroPost.title}
            </h2>
            <p className="text-gray-300 mt-3 line-clamp-2 md:text-lg">
              {heroPost.content}
            </p>
            <div className="mt-4 text-xs text-gray-400 font-mono">
              {new Date(heroPost.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </Link>
      )}

      {/* STANDARD GRID (Remaining Posts) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
        {gridPosts.map((post) => (
          <Link href={`/blog/${post.slug}`} key={post._id} className="group flex flex-col h-full">
            {/* Image Thumbnail */}
            <div className="relative aspect-video overflow-hidden rounded-xl border border-gray-800 bg-gray-900 mb-4">
              {post.coverImage && (
                <img 
                  src={post.coverImage} 
                  alt={post.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                />
              )}
            </div>

            {/* Content */}
            <div className="flex flex-col flex-grow">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-nsg-red uppercase tracking-widest">
                  {post.category || 'News'}
                </span>
                <span className="text-[10px] text-gray-500 font-mono">
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              <h3 className="text-xl font-bold leading-snug mb-2 group-hover:text-nsg-red transition">
                {post.title}
              </h3>
              
              <p className="text-sm text-gray-400 line-clamp-3 leading-relaxed">
                {post.content}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}