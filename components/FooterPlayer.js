'use client';

import { useState, useEffect } from 'react'; // Added useEffect
import dynamic from 'next/dynamic';
import { SITE_CONFIG } from '@/lib/config';

// Safe Import
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

export default function FooterPlayer() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [musicUrl, setMusicUrl] = useState(null);

  const toggleMute = () => setMuted(!muted);

  // 1. Try to fetch from Database first, fallback to Config file
  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data && data.youtubeAudioUrl) {
          setMusicUrl(data.youtubeAudioUrl);
        } else {
          setMusicUrl(SITE_CONFIG.youtubeAudioUrl);
        }
      })
      .catch(() => setMusicUrl(SITE_CONFIG.youtubeAudioUrl));
  }, []);

  if (!musicUrl) return null;

 return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-center gap-2">
      
      {/* --- THE FIX --- */}
      {/* 1. 'fixed top-0' keeps it in the document flow 
         2. 'left-[-9999px]' pushes it far off the screen so it's invisible
         3. We DO NOT reduce the width/height, so YouTube loads it happily
      */}
      <div className="fixed top-0 left-[-9999px]">
        <ReactPlayer
          url={musicUrl}
          playing={playing}
          muted={muted}
          // YouTube likes these dimensions better than 0x0
          width="200px" 
          height="200px"
          volume={1.0}
          onReady={() => setIsReady(true)}
          onError={(e) => console.error("Player Error:", e)}
          loop={false} 
          controls={false}
        />
      </div>

      {/* --- CONTROLS CONTAINER (Keep this exactly the same) --- */}
      <div className="flex items-center gap-2 bg-black/90 backdrop-blur-md p-3 rounded-full border border-gray-800 shadow-lg">
        
        <button
          onClick={toggleMute}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-800 text-gray-400 hover:text-white transition"
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? "🔇" : "🔊"}
        </button>

        <button 
          onClick={() => setPlaying(true)}
          disabled={playing} 
          className={`
            w-10 h-10 rounded-full flex items-center justify-center border border-gray-700 transition
            ${playing 
              ? 'bg-gray-900 text-green-500 shadow-[0_0_10px_rgba(0,255,0,0.5)] cursor-default' 
              : 'bg-gray-800 text-white hover:scale-105'
            }
          `}
        >
          ▶
        </button>

        <button 
          onClick={() => setPlaying(false)}
          disabled={!playing}
          className={`
            w-10 h-10 rounded-full flex items-center justify-center border border-gray-700 transition
            ${!playing 
              ? 'bg-gray-900 text-red-500 shadow-[0_0_10px_rgba(255,0,0,0.5)] cursor-default' 
              : 'bg-gray-800 text-white hover:scale-105'
            }
          `}
        >
          ⏸
        </button>
      </div>
    </div>
  );
}