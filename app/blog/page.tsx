'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link'; // Import is at the top where it belongs

// Define a type for our posts
interface BlogPost {
  _id: string;
  title: string;
  content: string;
  category: string;
  slug: string; // Added slug to interface
  createdAt: string;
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

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">Hip Hop <span className="text-nsg-red">Editorials</span></h1>
      
      {loading && <p className="text-gray-500">Loading articles...</p>}

      <div className="grid gap-6">
        {posts.length === 0 && !loading ? (
           <div className="p-6 border border-nsg-gray rounded bg-nsg-gray/50">
             <h2 className="text-xl font-bold">No articles yet.</h2>
             <p className="text-gray-400">Check back soon for the latest takes.</p>
           </div>
        ) : (
          posts.map((post) => (
            /* WRAP THE CARD IN THE LINK COMPONENT */
            <Link href={`/blog/${post.slug}`} key={post._id}>
              <div className="bg-nsg-gray p-8 rounded-lg border border-transparent hover:border-nsg-red transition group cursor-pointer">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-nsg-red uppercase tracking-widest">{post.category || 'News'}</span>
                    <h2 className="text-2xl font-bold mt-2 group-hover:text-nsg-red transition">{post.title}</h2>
                    <p className="text-gray-400 mt-2 line-clamp-2">{post.content}</p>
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}