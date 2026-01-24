'use client';
import { useState, useEffect } from 'react';
import ReactPlayer from 'react-player/youtube';

export default function LiveAlert({ onLiveActive }) {
  const [status, setStatus] = useState({ isLive: false, videoUrl: '' });

  useEffect(() => {
    // Check live status every 10 seconds
    const checkLive = () => {
      fetch('/api/live')
        .then(res => res.json())
        .then(data => {
          setStatus(data);
          // Tell the parent (FooterPlayer) if we are live so it can pause music
          if (onLiveActive) onLiveActive(data.isLive);
        })
        .catch(err => console.error(err));
    };

    checkLive(); // Check immediately
    const interval = setInterval(checkLive, 10000); // Then every 10s
    return () => clearInterval(interval);
  }, [onLiveActive]);

  if (!status.isLive || !status.videoUrl) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600"></span>
          </span>
          <h2 className="text-2xl font-black text-white tracking-tighter">LIVE ON AIR</h2>
        </div>
        <button 
           onClick={() => setStatus({ ...status, isLive: false })} // Local close (viewer can dismiss)
           className="text-gray-400 hover:text-white text-sm border border-gray-600 px-3 py-1 rounded"
        >
           Minimize Player ↘
        </button>
      </div>

      {/* VIDEO PLAYER */}
      <div className="w-full max-w-5xl aspect-video bg-black border border-gray-800 shadow-[0_0_50px_rgba(255,0,0,0.3)] rounded-xl overflow-hidden">
        <ReactPlayer 
          url={status.videoUrl} 
          width="100%" 
          height="100%" 
          playing={true} 
          controls={true} 
        />
      </div>

      <div className="mt-4 text-center">
        <h3 className="text-xl text-white font-bold">{status.title}</h3>
        <p className="text-gray-400 text-sm">Non-Stop Grind Radio Live Broadcast</p>
      </div>
    </div>
  );
}