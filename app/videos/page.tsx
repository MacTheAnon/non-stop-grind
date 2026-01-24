'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function VideosPage() {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    axios.get('/api/videos').then(res => setVideos(res.data.data));
  }, []);

  // Helper to extract YouTube ID
  const getThumbnail = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) 
      ? `https://img.youtube.com/vi/${match[2]}/maxresdefault.jpg` 
      : null;
  };

  return (
    <div className="max-w-7xl mx-auto py-10">
      <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-10 text-center">
        NSG <span className="text-primary">Visuals</span>
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((vid: any) => (
          <a key={vid._id} href={vid.youtubeUrl} target="_blank" className="group block bg-black border border-gray-800 rounded-xl overflow-hidden hover:border-primary transition-all">
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={getThumbnail(vid.youtubeUrl) || '/logo.png'} 
                alt={vid.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-black/50 group-hover:bg-transparent transition flex items-center justify-center">
                <span className="text-4xl">▶️</span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-white text-lg truncate">{vid.title}</h3>
              <p className="text-primary text-sm font-bold uppercase">{vid.artist}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}