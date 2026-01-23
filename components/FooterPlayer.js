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
      
      {/* --- THE FIX: DON'T USE 'hidden' --- */}
      {/* We use opacity-0 to make it invisible, but it's still 'there' so YouTube loads */}
      <div className="fixed bottom-0 right-0 opacity-0 pointer-events-none w-1 h-1 overflow-hidden">
        <ReactPlayer
          url={musicUrl}
          playing={playing}
          muted={muted}
          width="100%" 
          height="100%"
          volume={1.0}
          onReady={() => setIsReady(true)}
          onError={(e) => console.error("Player Error:", e)}
          // Set loop to false for Playlists so it goes to the next song
          loop={false} 
          controls={false}
        />
      </div>

      {/* --- CONTROLS CONTAINER --- */}
      <div className="flex items-center gap-2 bg-black/90 backdrop-blur-md p-3 rounded-full border border-gray-800 shadow-lg">
        
        {/* MUTE TOGGLE */}
        <button
          onClick={toggleMute}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-800 text-gray-400 hover:text-white transition"
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? "🔇" : "🔊"}
        </button>

        {/* PLAY BUTTON */}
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

        {/* PAUSE BUTTON */}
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