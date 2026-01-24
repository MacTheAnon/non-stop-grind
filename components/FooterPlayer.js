'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export default function FooterPlayer() {
  // Reference to the hidden HTML Audio Element
  const audioRef = useRef(null);
  
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [playlist, setPlaylist] = useState([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false); // Track if user clicked Play

  // 1. Fetch Playlist
  useEffect(() => {
    fetch('/api/music')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const shuffled = [...data].sort(() => Math.random() - 0.5);
          setPlaylist(shuffled);
          setCurrentTrackIndex(0);
          // We set playing=true, but browser might block it until user clicks.
          // The audioRef logic below handles that gracefullly.
          setPlaying(true); 
        }
      })
      .catch(err => console.error("Error loading playlist:", err));
  }, []);

  // 2. Handle Play/Pause Logic whenever 'playing' or 'currentTrackIndex' changes
  useEffect(() => {
    if (!audioRef.current) return;

    if (playing) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.log("Autoplay blocked by browser. User must click Play.", error);
          // If blocked, we visually revert to "Paused" state
          if (!hasInteracted) setPlaying(false);
        });
      }
    } else {
      audioRef.current.pause();
    }
  }, [playing, currentTrackIndex, hasInteracted]);

  // 3. Handle Mute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
  }, [muted]);

  // 4. Shuffle Logic
  const playNext = useCallback(() => {
    if (playlist.length > 0) {
      if (playlist.length === 1) {
        if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
        }
        return;
      }
      
      let nextIndex = Math.floor(Math.random() * playlist.length);
      while (nextIndex === currentTrackIndex) {
        nextIndex = Math.floor(Math.random() * playlist.length);
      }
      setCurrentTrackIndex(nextIndex);
      setPlaying(true); // Ensure next song plays
    }
  }, [playlist, currentTrackIndex]);

  // If no playlist, render nothing
  if (playlist.length === 0) return null;

  const currentUrl = playlist[currentTrackIndex]?.url;
  const currentTitle = playlist[currentTrackIndex]?.name || "Unknown Track";

  return (
    <>
      {/* --- NATIVE AUDIO ELEMENT (Hidden) --- */}
      <audio
        ref={audioRef}
        src={currentUrl}
        // No 'controls' attribute means it is invisible
        onEnded={playNext}
        onError={(e) => console.error("Audio Tag Error:", e)}
        // Force volume to max
        onLoadStart={(e) => { e.currentTarget.volume = 1.0; }}
      />

      {/* --- BOTTOM BAR CONTROLS --- */}
      <div className="fixed bottom-0 left-0 w-full bg-black border-t border-gray-800 p-3 z-50 flex items-center justify-between shadow-[0_-5px_15px_rgba(0,0,0,0.5)]">
        
        {/* LEFT: INFO */}
        <div className="flex flex-col pl-4 min-w-[120px]">
            <span className="text-nsg-red font-bold text-[10px] tracking-widest uppercase mb-0.5">NOW PLAYING</span>
            <span className="text-white text-sm font-medium truncate max-w-[200px] sm:max-w-xs">
                {currentTitle}
            </span>
        </div>

        {/* CENTER: CONTROLS */}
        <div className="flex items-center gap-6 absolute left-1/2 transform -translate-x-1/2">
             {/* PAUSE */}
            <button 
                onClick={() => { setPlaying(false); setHasInteracted(true); }}
                className={`text-xl transition hover:scale-110 ${!playing ? 'text-gray-600' : 'text-gray-300 hover:text-white'}`}
            >
                ⏸
            </button>

            {/* PLAY */}
            <button 
                onClick={() => { setPlaying(true); setHasInteracted(true); }}
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition hover:scale-105
                ${playing ? 'border-gray-800 text-gray-800 bg-gray-900' : 'border-white text-white bg-white/10'}`}
            >
                ▶
            </button>

            {/* SKIP */}
            <button 
                onClick={() => { playNext(); setHasInteracted(true); }}
                className="text-xl text-white hover:text-nsg-red transition hover:scale-110"
            >
                ⏭
            </button>
        </div>

        {/* RIGHT: MUTE */}
        <div className="pr-4">
            <button 
                onClick={() => setMuted(!muted)}
                className="text-gray-400 hover:text-white transition"
            >
                {muted ? "🔇" : "🔊"}
            </button>
        </div>

      </div>
    </>
  );
}