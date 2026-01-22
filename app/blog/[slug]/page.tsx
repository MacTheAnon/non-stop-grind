'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'next/navigation';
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
  // FIX: We explicitly tell TypeScript that "slug" is a string
  const params = useParams<{ slug: string }>();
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

  if (loading) return <div className="p-10 text-gray-500">Loading article...</div>;
  if (!post) return <div className="p-10 text-nsg-red">Article not found.</div>;

  return (
    <div className="max-w-3xl mx-auto py-10">
      <span className="text-nsg-red font-bold tracking-widest uppercase text-sm">
        {post.category}
      </span>

      <h1 className="text-4xl md:text-5xl font-black mt-2 mb-6 leading-tight">
        {post.title}
      </h1>

      <div className="flex items-center text-gray-500 text-sm mb-8 border-b border-gray-800 pb-8">
        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        <span className="mx-2">•</span>
        <span>By KGMAC</span>
      </div>

      {post.coverImage && (
        <img 
          src={post.coverImage} 
          alt={post.title} 
          className="w-full h-auto rounded-lg mb-8"
        />
      )}

      <div className="prose prose-invert prose-lg max-w-none text-gray-300">
        <p className="whitespace-pre-wrap">{post.content}</p>
      </div>

      <div className="mt-16">
        <CommentSection postId={post._id} />
      </div>
    </div>
  );
}