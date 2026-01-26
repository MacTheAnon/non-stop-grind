'use client'; // Needed for the subscribe form state

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { siteConfig } from '@/lib/site-config';

// Helper: Turn links into Embed Players
const getEmbedUrl = (url: string) => {
  if (!url) return null;
  if (url.includes('open.spotify.com')) return url.replace('open.spotify.com', 'open.spotify.com/embed');
  if (url.includes('music.apple.com')) return url.replace('music.apple.com', 'embed.music.apple.com');
  if (url.includes('youtu')) {
    const videoId = url.split('v=')[1]?.split('&')[0] || url.split('youtu.be/')[1];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  return null;
};

export default function Home() {
  // --- STATE ---
  const [trendingSongs, setTrendingSongs] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState('');

  // --- FETCH DATA (Client-Side for simplicity with 'use client') ---
  useEffect(() => {
    fetch('/api/trending')
      .then(res => res.json())
      .then(data => {
        if(data.success && Array.isArray(data.data)) {
          setTrendingSongs(data.data);
        }
      })
      .catch(err => console.error("Failed to fetch trending:", err));
  }, []);

  // --- SUBSCRIBE HANDLER ---
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubStatus('Loading...');
    
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubStatus('✅ Subscribed!');
        setEmail('');
      } else {
        setSubStatus('❌ Error. Try again.');
      }
    } catch (error) {
      setSubStatus('❌ Error.');
    }
  };

  // --- BRANDING LOGIC ---
  const nameParts = siteConfig.name.split(' ');
  const lastName = nameParts.pop(); 
  const firstName = nameParts.join(' ');

  return (
    <div className="flex flex-col items-center min-h-screen pb-20">
      
      {/* 1. HERO SECTION */}
      <div className="text-center mt-16 mb-16 px-4 flex flex-col items-center">
        <Image 
          src="/logo.png" 
          alt={`${siteConfig.name} Logo`}
          width={300} 
          height={150} 
          priority
          className="mb-8 object-contain"
          style={{ filter: 'drop-shadow(0 0 10px var(--color-primary)) drop-shadow(0 0 30px var(--color-primary))' }}
        />
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4 uppercase">
          {firstName} <span className="text-primary">{lastName}</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          {siteConfig.description}
        </p>
      </div>

      {/* 2. DONATE / SUPPORT SECTION (NEW) */}
      <div className="w-full max-w-4xl px-4 mb-20">
        <div className="bg-secondary/30 border border-secondary p-8 rounded-2xl text-center backdrop-blur-sm">
          <h2 className="text-2xl font-bold mb-4 uppercase italic">🤝 Support the Movement</h2>
          <p className="text-gray-400 mb-6 text-sm md:text-base max-w-lg mx-auto">
            Help us keep the platform running and independent. Every contribution goes directly back into content creation.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {siteConfig.support.cashapp && (
              <a href={siteConfig.support.cashapp} target="_blank" className="bg-[#00D632] text-black font-bold py-3 px-6 rounded-full hover:brightness-110 transition flex items-center gap-2">
                💲 Cash App
              </a>
            )}
            {siteConfig.support.ko_fi && (
              <a href={siteConfig.support.ko_fi} target="_blank" className="bg-[#FF5E5B] text-white font-bold py-3 px-6 rounded-full hover:brightness-110 transition flex items-center gap-2">
                ☕ Ko-fi
              </a>
            )}
            {siteConfig.support.buymeacoffee && (
              <a href={siteConfig.support.buymeacoffee} target="_blank" className="bg-[#FFDD00] text-black font-bold py-3 px-6 rounded-full hover:brightness-110 transition flex items-center gap-2">
                🥐 Buy Me a Coffee
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 3. TRENDING MUSIC */}
      {siteConfig.features.trending && (
        <div className="w-full max-w-6xl px-4 mb-20">
          <div className="flex items-center gap-3 mb-8 border-b border-gray-800 pb-4">
            <h2 className="text-3xl font-bold">📈 Trending Now</h2>
            <span className="text-xs font-bold bg-primary text-white px-2 py-1 rounded">HOT</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trendingSongs.length === 0 ? (
              <div className="col-span-2 text-center text-gray-500 py-10 bg-secondary rounded border border-gray-800">
                <p>No trending songs yet.</p>
                <p className="text-sm">Go to <Link href="/admin" className="text-primary underline">/admin</Link> to feature music here.</p>
              </div>
            ) : (
              trendingSongs.map((song: any) => {
                const embedUrl = getEmbedUrl(song.link);
                return (
                  <div key={song._id} className="bg-secondary rounded-lg overflow-hidden border border-gray-800 hover:border-primary transition">
                    {embedUrl ? (
                      <iframe 
                        src={embedUrl} 
                        width="100%" 
                        height={embedUrl.includes('youtube') ? "315" : "152"} 
                        style={{ border: 0 }}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                        loading="lazy"
                        className="w-full"
                      ></iframe>
                    ) : (
                      <div className="p-6">
                        <h3 className="font-bold text-lg text-white">{song.songTitle}</h3>
                        <p className="text-sm text-gray-400 mb-4">{song.artist}</p>
                        <a href={song.link} target="_blank" className="inline-block bg-white text-black px-4 py-2 text-xs font-bold rounded uppercase">Listen Now</a>
                      </div>
                    )}
                    <div className="p-3 bg-black/50">
                       <h3 className="font-bold text-white text-sm">{song.songTitle}</h3>
                       <p className="text-xs text-gray-400">{song.artist}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
      
      {/* 4. NEWSLETTER SUBSCRIPTION (NEW) */}
      <div className="w-full bg-secondary py-16 mb-16 border-y border-gray-800">
        <div className="max-w-xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black mb-2 uppercase">📩 Join the Inner Circle</h2>
          <p className="text-gray-400 mb-6">Get exclusive drops, news, and discount codes sent to your inbox.</p>
          
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
            <input 
              type="email" 
              placeholder="Enter your email..." 
              className="flex-grow bg-black border border-gray-700 text-white px-4 py-3 rounded-lg focus:border-primary outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button className="bg-primary text-white font-bold px-6 py-3 rounded-lg hover:brightness-110 transition whitespace-nowrap">
              SUBSCRIBE
            </button>
          </form>
          {subStatus && <p className="mt-4 text-sm font-bold text-primary">{subStatus}</p>}
        </div>
      </div>

      {/* 5. NAVIGATION CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl px-4">
        {siteConfig.features.blog && (
          <Link href="/blog">
            <div className="bg-secondary p-8 rounded-lg hover:border-primary border border-transparent transition cursor-pointer h-full">
              <h2 className="text-2xl font-bold mb-2">🔥 Latest Drops</h2>
              <p className="text-gray-400">Read our editorials and reviews.</p>
            </div>
          </Link>
        )}
        {siteConfig.features.podcast && (
          <Link href="/podcast">
            <div className="bg-secondary p-8 rounded-lg hover:border-primary border border-transparent transition cursor-pointer h-full">
              <h2 className="text-2xl font-bold mb-2">🎙️ Podcast</h2>
              <p className="text-gray-400">Listen to the latest episodes.</p>
            </div>
          </Link>
        )}
      </div>

    </div>
  );
}