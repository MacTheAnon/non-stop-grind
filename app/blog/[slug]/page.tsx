'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useRouter } from 'next/navigation';
import CommentSection from '../../../components/CommentSection'; 

interface BlogPost {
  _id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  coverImage?: string;
}

export default function SinglePostPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug; 

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      axios.get(`/api/posts/${slug}`)
        .then((res) => {
          setPost(res.data.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [slug]);

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center text-gray-500 font-mono text-sm animate-pulse">LOADING CONTENT...</div>;
  if (!post) return <div className="min-h-[50vh] flex items-center justify-center text-primary font-bold">404 - Article Not Found</div>;

  return (
    <article className="max-w-4xl mx-auto pt-4 md:pt-10">
      
      {/* NAV BACK */}
      <button 
        onClick={() => router.back()} 
        className="text-gray-500 hover:text-white text-xs font-bold tracking-widest uppercase mb-8 flex items-center gap-2 transition"
      >
        ← Back to Feed
      </button>

      {/* HEADER SECTION */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <span className="inline-block px-3 py-1 bg-gray-800 text-primary border border-gray-700 text-[10px] font-bold tracking-widest uppercase rounded-full mb-4">
          {post.category || 'Editorial'}
        </span>
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-black leading-tight mb-6">
          {post.title}
        </h1>
        <div className="flex justify-center items-center gap-4 text-xs md:text-sm text-gray-400 font-mono border-t border-b border-gray-800 py-4">
          <span>By KGMAC</span>
          <span>•</span>
          <span>{new Date(post.createdAt).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* COVER IMAGE */}
      {post.coverImage && (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden mb-12 border border-gray-800 shadow-2xl">
          <img 
            src={post.coverImage} 
            alt={post.title} 
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* ARTICLE CONTENT */}
      {/* prose-lg increases font size, prose-invert makes it look good on dark mode */}
      <div className="prose prose-invert prose-lg md:prose-xl max-w-2xl mx-auto text-gray-300 leading-relaxed">
        <p className="whitespace-pre-wrap">{post.content}</p>
      </div>

      {/* FOOTER AREA */}
      <div className="max-w-2xl mx-auto mt-16 pt-10 border-t border-gray-800">
        <h3 className="text-xl font-bold mb-6">Discussion</h3>
        <CommentSection postId={post._id} />
      </div>

    </article>
  );
}