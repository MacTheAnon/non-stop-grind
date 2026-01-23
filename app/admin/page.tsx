'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
// IMPORT THE TYPED BUTTON FROM UTILS
import { UploadButton } from "../utils/uploadthing"; 

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  
  // Tab State - Added 'music' to the default list
  const [activeTab, setActiveTab] = useState('blog'); 

  // --- NEW: MUSIC SETTINGS STATE ---
  const [musicUrl, setMusicUrl] = useState('');
  const [musicLoading, setMusicLoading] = useState(false);

  // --- FORM STATES ---
  const [blogForm, setBlogForm] = useState({ 
    title: '', 
    content: '', 
    category: 'News', 
    slug: '' 
  });
  
  const [productForm, setProductForm] = useState({ 
    name: '', 
    price: 0, 
    printfulVariantId: 0, 
    description: '', 
    image: '' 
  });

  const [podcastForm, setPodcastForm] = useState({ 
    title: '', 
    description: '', 
    audioUrl: '', 
    duration: '' 
  });

  const [trendingForm, setTrendingForm] = useState({ 
    artist: '', 
    songTitle: '', 
    link: '' 
  });

  // --- USE EFFECT: Fetch Music Settings on Load ---
  useEffect(() => {
    // Only fetch if authenticated (optional, but good practice)
    if (isAuthenticated) {
      fetch('/api/settings')
        .then(res => res.json())
        .then(data => {
          if (data && data.youtubeAudioUrl) {
            setMusicUrl(data.youtubeAudioUrl);
          }
        })
        .catch(err => console.error("Failed to fetch settings:", err));
    }
  }, [isAuthenticated]);

  // --- HANDLERS ---

  const handleLogin = () => {
    if (password === 'nsg2026') { 
      setIsAuthenticated(true);
    } else {
      alert('Wrong password');
    }
  };

  const saveMusicSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setMusicLoading(true);
    
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ youtubeAudioUrl: musicUrl }),
      });
      alert('✅ Music Link Updated!');
    } catch (error) {
      alert('Error updating music settings');
    } finally {
      setMusicLoading(false);
    }
  };

  // --- HELPER: CUSTOM UPLOAD BUTTON ---
  const NSGUploadBtn = ({ endpoint, onUploadComplete }: { endpoint: "imageUploader" | "audioUploader", onUploadComplete: (url: string) => void }) => (
    <div className="bg-black border border-gray-700 p-4 rounded flex justify-between items-center my-2">
      <span className="text-gray-400 text-sm">Upload File:</span>
      <div className="z-10">
        <UploadButton
          endpoint={endpoint}
          onClientUploadComplete={(res) => {
            if (res && res[0]) {
              onUploadComplete(res[0].url);
              alert("Upload Successful!");
            }
          }}
          onUploadError={(error: Error) => {
            alert(`Upload Error: ${error.message}`);
          }}
          appearance={{
            button: { background: "#ff0000", color: "white", padding: "10px", fontSize: "14px" },
            allowedContent: { color: "#888" }
          }}
        />
      </div>
    </div>
  );

  // --- SUBMIT HANDLERS ---

  const submitBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/posts', blogForm);
      alert('Post Published!');
      setBlogForm({ title: '', content: '', category: 'News', slug: '' });
    } catch (err: any) {
      console.error(err);
      alert('Error publishing post');
    }
  };

  const submitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...productForm, price: productForm.price * 100 };
      await axios.post('/api/products', payload); 
      alert('Product Added!');
      setProductForm({ name: '', price: 0, printfulVariantId: 0, description: '', image: '' });
    } catch (err: any) {
      console.error("Full Error:", err);
      // @ts-ignore
      alert(`Error adding product: ${err.response?.data?.error || err.message}`);
    }
  };

  const submitPodcast = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/episodes', podcastForm);
      alert('Podcast Episode Uploaded!');
      setPodcastForm({ title: '', description: '', audioUrl: '', duration: '' });
    } catch (err: any) {
      console.error(err);
      // @ts-ignore
      alert(`Error uploading episode: ${err.response?.data?.error || err.message}`);
    }
  };

  const submitTrending = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/trending', trendingForm);
      alert('Song/Video Added to Trending!');
      setTrendingForm({ artist: '', songTitle: '', link: '' });
    } catch (err: any) {
      console.error(err);
      // @ts-ignore
      alert(`Error adding song: ${err.response?.data?.error || err.message}`);
    }
  };

  // --- LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="bg-nsg-gray p-8 rounded border border-gray-700">
          <h1 className="text-xl font-bold mb-4">NSG Command Center</h1>
          <input 
            type="password" 
            placeholder="Enter Password" 
            className="w-full p-2 bg-black border border-gray-600 rounded mb-4 text-white"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button onClick={handleLogin} className="w-full bg-nsg-red py-2 font-bold rounded">ACCESS</button>
        </div>
      </div>
    );
  }

  // --- MAIN DASHBOARD ---
  return (
    <div className="max-w-4xl mx-auto pb-20 pt-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Admin <span className="text-nsg-red">Dashboard</span></h1>
      
      {/* TABS Navigation */}
      <div className="flex gap-4 mb-8 overflow-x-auto pb-2 border-b border-gray-800">
        {['blog', 'product', 'podcast', 'trending', 'music'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-t-lg font-bold capitalize whitespace-nowrap transition-colors
              ${activeTab === tab 
                ? 'bg-nsg-red text-white' 
                : 'bg-transparent text-gray-400 hover:text-white hover:bg-gray-900'
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* --- 1. BLOG FORM --- */}
      {activeTab === 'blog' && (
        <form onSubmit={submitBlog} className="bg-nsg-gray p-6 rounded space-y-4 border border-gray-800">
          <h2 className="text-xl font-bold mb-4">Write Article</h2>
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Article Title" 
            value={blogForm.title}
            onChange={e => setBlogForm({...blogForm, title: e.target.value})}
          />
           <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="URL Slug (e.g. my-new-song)" 
            value={blogForm.slug}
            onChange={e => setBlogForm({...blogForm, slug: e.target.value})}
          />
          <select 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white"
            value={blogForm.category}
            onChange={e => setBlogForm({...blogForm, category: e.target.value})}
          >
            <option>News</option>
            <option>Review</option>
            <option>Editorial</option>
          </select>
          <textarea 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white h-40" 
            placeholder="Content..." 
            value={blogForm.content}
            onChange={e => setBlogForm({...blogForm, content: e.target.value})}
          />
          <button type="submit" className="bg-nsg-red px-6 py-2 font-bold rounded w-full">PUBLISH POST</button>
        </form>
      )}

      {/* --- 2. PRODUCT FORM --- */}
      {activeTab === 'product' && (
        <form onSubmit={submitProduct} className="bg-nsg-gray p-6 rounded space-y-4 border border-gray-800">
          <h2 className="text-xl font-bold mb-4">Add Merch</h2>
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Product Name" 
            value={productForm.name}
            onChange={e => setProductForm({...productForm, name: e.target.value})}
          />
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Description" 
            value={productForm.description}
            onChange={e => setProductForm({...productForm, description: e.target.value})}
          />
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Price (in dollars)" 
            type="number"
            value={productForm.price || ''}
            onChange={e => setProductForm({...productForm, price: Number(e.target.value)})}
          />
          
          <NSGUploadBtn 
            endpoint="imageUploader" 
            onUploadComplete={(url) => setProductForm({...productForm, image: url})} 
          />
          {productForm.image && <p className="text-green-500 text-sm">✅ Image Uploaded!</p>}

          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Printful Variant ID (e.g. 4011)" 
            type="number"
            value={productForm.printfulVariantId || ''}
            onChange={e => setProductForm({...productForm, printfulVariantId: Number(e.target.value)})}
          />
          <button type="submit" className="bg-green-600 px-6 py-2 font-bold rounded hover:bg-green-500 transition w-full">
            ADD TO SHOP
          </button>
        </form>
      )}

      {/* --- 3. PODCAST FORM --- */}
      {activeTab === 'podcast' && (
        <form onSubmit={submitPodcast} className="bg-nsg-gray p-6 rounded space-y-4 border border-gray-800">
          <h2 className="text-xl font-bold mb-4">Upload Podcast Episode</h2>
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Episode Title" 
            value={podcastForm.title}
            onChange={e => setPodcastForm({...podcastForm, title: e.target.value})}
          />
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Description" 
            value={podcastForm.description}
            onChange={e => setPodcastForm({...podcastForm, description: e.target.value})}
          />
          
          <NSGUploadBtn 
            endpoint="audioUploader" 
            onUploadComplete={(url) => setPodcastForm({...podcastForm, audioUrl: url})} 
          />
          {podcastForm.audioUrl && <p className="text-blue-500 text-sm">✅ Audio File Ready!</p>}

          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Duration (e.g. 45:00)" 
            value={podcastForm.duration}
            onChange={e => setPodcastForm({...podcastForm, duration: e.target.value})}
          />
          <button type="submit" className="bg-blue-600 px-6 py-2 font-bold rounded hover:bg-blue-500 transition w-full">
            UPLOAD EPISODE
          </button>
        </form>
      )}

      {/* --- 4. TRENDING MUSIC FORM --- */}
      {activeTab === 'trending' && (
        <form onSubmit={submitTrending} className="bg-nsg-gray p-6 rounded space-y-4 border border-gray-800">
          <h2 className="text-xl font-bold mb-4">Add Trending Song/Video</h2>
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Artist Name" 
            value={trendingForm.artist} 
            onChange={e => setTrendingForm({...trendingForm, artist: e.target.value})} 
          />
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Song Title" 
            value={trendingForm.songTitle} 
            onChange={e => setTrendingForm({...trendingForm, songTitle: e.target.value})} 
          />
          
          <div className="bg-black border border-gray-700 p-4 rounded text-sm text-gray-400 mb-2">
            <strong>Tip:</strong> Paste the link. The homepage will automatically turn it into a player.
            <br />
            Supported: <strong>Spotify, Apple Music, YouTube</strong>.
          </div>

          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Link (e.g. youtube.com/watch?v=...)" 
            value={trendingForm.link} 
            onChange={e => setTrendingForm({...trendingForm, link: e.target.value})} 
          />
          
          <button type="submit" className="bg-purple-600 px-6 py-2 font-bold rounded hover:bg-purple-500 transition w-full">
            FEATURE
          </button>
        </form>
      )}

      {/* --- 5. MUSIC SETTINGS FORM (NEW TAB) --- */}
      {activeTab === 'music' && (
        <div className="bg-nsg-gray p-6 rounded-lg border border-gray-800 mb-8">
          <h2 className="text-2xl font-bold mb-4">🎵 Background Music</h2>
          <p className="text-gray-400 mb-4 text-sm">
            Set the background music for the entire site. Use a single video or a playlist link.
          </p>
          <form onSubmit={saveMusicSettings} className="flex flex-col gap-4">
            <input 
              type="text" 
              value={musicUrl}
              onChange={(e) => setMusicUrl(e.target.value)}
              className="w-full p-3 bg-black border border-gray-700 rounded text-white focus:border-nsg-red focus:outline-none"
              placeholder="Paste YouTube Link or Playlist..."
            />
            <button 
              type="submit"
              disabled={musicLoading}
              className="bg-white text-black font-bold px-6 py-3 rounded hover:bg-gray-200 transition"
            >
              {musicLoading ? 'Saving...' : 'Save Music Settings'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
}