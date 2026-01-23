'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { SITE_CONFIG } from '@/lib/config';

// Import ReactPlayer dynamically to disable SSR
const ReactPlayer = dynamic(() => import('react-player/youtube'), { ssr: false });

export default function FooterPlayer() {
  const [playing, setPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [muted, setMuted] = useState(false); // New state for mute

  const togglePlay = () => setPlaying(!playing);
  const toggleMute = () => setMuted(!muted);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-center gap-2">
      
      {/* --- HIDDEN YOUTUBE PLAYER --- */}
      <div className="hidden">
        <ReactPlayer
          url={SITE_CONFIG.youtubeAudioUrl}
          playing={playing}
          muted={muted} // Connects to our mute state
          width="0"
          height="0"
          volume={1.0} // Max volume, controlled by mute
          onReady={() => setIsReady(true)}
          loop={true}
          controls={false}
        />
      </div>

      {/* --- CONTROLS CONTAINER --- */}
      <div className="flex items-center gap-3 bg-black/80 backdrop-blur-md p-2 rounded-full border border-gray-800">
        
        {/* MUTE BUTTON (Small) */}
        <button
          onClick={toggleMute}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition"
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? (
            // Muted Icon
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <line x1="23" y1="9" x2="17" y2="15"></line>
              <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
          ) : (
            // Volume Icon
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
          )}
        </button>

        {/* PLAY/PAUSE BUTTON (Big & Glowing) */}
        <button 
          onClick={togglePlay}
          disabled={!isReady}
          className={`
            w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border border-gray-900
            ${isReady 
              ? 'bg-nsg-red cursor-pointer hover:scale-110 text-white' 
              : 'bg-gray-700 cursor-wait text-gray-500'
            }
            ${playing 
              ? 'shadow-[0_0_20px_rgba(255,0,0,0.8)]' 
              : 'shadow-none'
            }
          `}
        >
          {!isReady ? (
            <span className="text-xs font-bold">...</span>
          ) : playing ? (
            // Pause Icon
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <rect x="6" y="4" width="4" height="16"></rect>
              <rect x="14" y="4" width="4" height="16"></rect>
            </svg>
          ) : (
            // Play Icon
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          )}
        </button>
      </div>

    </div>
  );
}