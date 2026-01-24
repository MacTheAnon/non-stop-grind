import Link from 'next/link';
import Image from 'next/image'; // <--- Added this import
import dbConnect from '../lib/dbConnect';
import Trending from '../models/Trending';
import { siteConfig } from '@/lib/site-config'; // Import the config
// 1. Fetch Trending Songs from DB
async function getTrending() {
  await dbConnect();
  const songs = await Trending.find({}).sort({ createdAt: -1 }).limit(4);
  return JSON.parse(JSON.stringify(songs));
}

// 2. Helper: Turn links into Embed Players
const getEmbedUrl = (url: string) => {
  if (!url) return null;
  
  // Spotify
  if (url.includes('open.spotify.com')) {
    return url.replace('open.spotify.com', 'open.spotify.com/embed');
  }
  
  // Apple Music
  if (url.includes('music.apple.com')) {
    return url.replace('music.apple.com', 'embed.music.apple.com');
  }

  // YouTube
  if (url.includes('youtube.com/watch')) {
    const videoId = url.split('v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1];
    return `https://www.youtube.com/embed/${videoId}`;
  }

  return null;
};

export default async function Home() {
  const trendingSongs = await getTrending();

  return (
    <div className="flex flex-col items-center min-h-screen pb-20">
      
      {/* HERO SECTION (Updated with Logo) */}
      <div className="text-center mt-16 mb-16 px-4 flex flex-col items-center">
        
        {/* --- LOGO --- */}
        <Image 
          src="/logo.png" 
          alt="Non Stop Grind Logo" 
          width={300} 
          height={150} 
          priority
          className="mb-8 object-contain"
          // Using inline style guarantees the CSS applies and layers two shadows for intensity
          style={{ 
            filter: 'drop-shadow(0 0 10px rgba(255, 0, 0, 0.8)) drop-shadow(0 0 30px rgba(255, 0, 0, 0.5))' 
          }}
/>

        <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4">
          DAILY <span className="text-primary">HIP HOP</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          The official hub for Non Stop Grind. Podcasts, Editorials, and Merch.
        </p>
      </div>

      {/* --- TRENDING MUSIC --- */}
      <div className="w-full max-w-6xl px-4 mb-24">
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
                      <a 
                        href={song.link} 
                        target="_blank" 
                        className="inline-block bg-white text-black px-4 py-2 text-xs font-bold rounded uppercase"
                      >
                        Listen Now
                      </a>
                    </div>
                  )}
                  {/* Song Info */}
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
      
      {/* --- NAVIGATION CARDS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl px-4">
        <Link href="/blog">
          <div className="bg-secondary p-8 rounded-lg hover:border-primary border border-transparent transition cursor-pointer h-full">
            <h2 className="text-2xl font-bold mb-2">🔥 Latest Drops</h2>
            <p className="text-gray-400">Read our editorials and reviews on the newest albums.</p>
          </div>
        </Link>
        
        <Link href="/podcast">
          <div className="bg-secondary p-8 rounded-lg hover:border-primary border border-transparent transition cursor-pointer h-full">
            <h2 className="text-2xl font-bold mb-2">🎙️ Podcast</h2>
            <p className="text-gray-400">Listen to the latest episode of Non Stop Grind.</p>
          </div>
        </Link>
      </div>

    </div>
  );
}