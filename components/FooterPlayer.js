'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { SITE_CONFIG } from '@/lib/config';

// Safe Import
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

export default function FooterPlayer() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [musicUrl, setMusicUrl] = useState(null);

  // DEBUG: Visual cue to see if it actually starts
  const [debugStatus, setDebugStatus] = useState("Stopped");

  const toggleMute = () => setMuted(!muted);

  useEffect(() => {
    // 1. Force Lofi Girl for this test (It is the most reliable stream)
    setMusicUrl("https://www.youtube.com/watch?v=jfKfPfyJRdk");
    
    // If you want to use the database URL later, uncomment this:
    /*
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data && data.youtubeAudioUrl) setMusicUrl(data.youtubeAudioUrl);
        else setMusicUrl(SITE_CONFIG.youtubeAudioUrl);
      })
      .catch(() => setMusicUrl(SITE_CONFIG.youtubeAudioUrl));
    */
  }, []);

  if (!musicUrl) return null;

  return (
    <>
      {/* --- THE GHOST PLAYER --- */}
      {/* STRATEGY: We make the player occupy the ENTIRE screen background.
          YouTube thinks: "This is a full screen video, I must play audio!"
          CSS: fixed, full width/height, behind everything (z-[-1]), transparent (opacity-0)
      */}
      <div className="fixed inset-0 z-[-1] opacity-0 pointer-events-none overflow-hidden">
        <ReactPlayer
          url={musicUrl}
          playing={playing}
          muted={muted}
          // Full screen dimensions to bypass "hidden player" detection
          width="100%" 
          height="100%"
          volume={1.0}
          onReady={() => setIsReady(true)}
          onStart={() => setDebugStatus("Playing (Audio Should Work)")}
          onError={(e) => {
             console.error("Player Error:", e);
             setDebugStatus("ERROR: Check Console");
          }}
          loop={false} 
        />
      </div>

      {/* --- CONTROLS UI --- */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-center gap-2">
        
        {/* DEBUG LABEL: Tells you what the player is doing internally */}
        <div className="bg-black/80 text-white text-[10px] px-2 py-1 rounded border border-gray-700">
           Status: {debugStatus}
        </div>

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
    </>
  );
}