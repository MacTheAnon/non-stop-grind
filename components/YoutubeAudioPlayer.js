'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
// If your config file is also JS now, make sure it exports the object correctly
import { SITE_CONFIG } from '@/lib/config';

// Dynamically import ReactPlayer to avoid "window is not defined" errors in Next.js
const ReactPlayer = dynamic(() => import('react-player/youtube'), { ssr: false });

export default function YouTubeAudioPlayer() {
  const [playing, setPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  
  const togglePlay = () => {
    setPlaying(!playing);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-4">
      {/* THE INVISIBLE PLAYER */}
      <div className="hidden">
        <ReactPlayer
          url={SITE_CONFIG.youtubeAudioUrl} 
          playing={playing}
          width="0"
          height="0"
          volume={0.8}
          onReady={() => setIsReady(true)}
          loop={true} 
          controls={false}
        />
      </div>

      {/* CUSTOM GLOWING BUTTON */}
      <button 
        onClick={togglePlay}
        disabled={!isReady} 
        className={`
          w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
          ${isReady ? 'bg-primary cursor-pointer hover:scale-110' : 'bg-gray-600 cursor-wait'}
          ${playing ? 'shadow-[0_0_20px_rgba(255,0,0,0.8)]' : 'shadow-none'}
        `}
      >
        {!isReady ? (
          <span className="text-xs text-white">...</span> 
        ) : playing ? (
          <span className="text-white">⏸</span> 
        ) : (
          <span className="text-white ml-1">▶</span> 
        )}
      </button>
    </div>
  );
}