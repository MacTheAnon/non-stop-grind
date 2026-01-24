'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { UploadButton } from "../utils/uploadthing"; 

export default function AdminDashboard() {
  // --- AUTHENTICATION STATE ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  
  // --- TAB STATE ---
  const [activeTab, setActiveTab] = useState('blog'); 

  // --- LIVE STUDIO STATE ---
  const [isLive, setIsLive] = useState(false);
  const [liveUrl, setLiveUrl] = useState('');
  const [liveTitle, setLiveTitle] = useState('');

  // --- MUSIC PLAYLIST STATE ---
  const [musicCatalog, setMusicCatalog] = useState<any[]>([]);
  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackUrl, setNewTrackUrl] = useState('');

  // --- BLOG FORM STATE ---
  const [blogForm, setBlogForm] = useState({ 
    title: '', 
    content: '', 
    category: 'News', 
    slug: '' 
  });
  
  // --- PRODUCT FORM STATE ---
  const [productForm, setProductForm] = useState({ 
    name: '', 
    price: 0, 
    printfulVariantId: 0, 
    description: '', 
    image: '' 
  });

  // --- PODCAST FORM STATE ---
  const [podcastForm, setPodcastForm] = useState({ 
    title: '', 
    description: '', 
    audioUrl: '', 
    duration: '' 
  });

  // --- TRENDING FORM STATE ---
  const [trendingForm, setTrendingForm] = useState({ 
    artist: '', 
    songTitle: '', 
    link: '' 
  });

  // --- INITIAL DATA FETCH ---
  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated]);

  const refreshData = () => {
    refreshMusicData();
    refreshLiveData();
  };

  const refreshMusicData = () => {
    fetch('/api/music')
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) {
          setMusicCatalog(data);
        }
      })
      .catch(err => console.error("Failed catalog fetch", err));
  };

  const refreshLiveData = () => {
    fetch('/api/live')
      .then(res => res.json())
      .then(data => {
        setIsLive(data.isLive);
        setLiveUrl(data.videoUrl || '');
        setLiveTitle(data.title || '');
      })
      .catch(err => console.error("Failed live fetch", err));
  };

  const handleLogin = () => {
    if (password === 'nsg2026') {
      setIsAuthenticated(true);
    } else {
      alert('Wrong password');
    }
  };

  // --- LIVE STUDIO HANDLERS ---
  const toggleLiveStatus = async (goLive: boolean) => {
    try {
      await axios.post('/api/live', { 
        isLive: goLive, 
        videoUrl: liveUrl,
        title: liveTitle || "Live Podcast"
      });
      setIsLive(goLive);
      if (goLive) {
        alert("🔴 YOU ARE NOW LIVE ON AIR! The site has switched to broadcast mode.");
      } else {
        alert("✅ Broadcast Ended. Site returned to normal music mode.");
      }
    } catch (error) {
      alert("Error updating live status");
    }
  };

  // --- MUSIC HANDLERS (Auto-Save Logic) ---
  const onSongUploadComplete = async (url: string) => {
    setNewTrackUrl(url);
    
    // If name is entered, auto-save immediately
    if (newTrackName) {
      try {
        await axios.post('/api/music', { name: newTrackName, url: url });
        alert("✅ Track Uploaded & Added to Playlist!");
        setNewTrackName('');
        setNewTrackUrl('');
        refreshMusicData(); 
      } catch (e) { 
        alert("Error saving song to database"); 
      }
    } else {
      // If no name, prompt user to add it manually
      alert("⚠️ File uploaded! Now please click 'Add to Playlist' to save it.");
    }
  };

  const handleAddToPlaylist = async () => {
    if (!newTrackName || !newTrackUrl) return alert("Please upload a file and give it a name.");
    
    try {
      await axios.post('/api/music', { name: newTrackName, url: newTrackUrl });
      alert("✅ Track added manually!");
      setNewTrackName('');
      setNewTrackUrl('');
      refreshMusicData(); 
    } catch (error) {
      alert("Error saving track");
    }
  };

  const handleDeleteTrack = async (id: string) => {
    if(!confirm("Remove this song from the playlist?")) return;
    try {
      await axios.delete(`/api/music?id=${id}`);
      refreshMusicData();
    } catch (error) {
      alert("Error deleting track");
    }
  };

  // --- HELPER COMPONENT: Upload Button ---
  const NSGUploadBtn = ({ endpoint, onUploadComplete }: any) => (
    <div className="bg-black border border-gray-700 p-4 rounded flex justify-between items-center my-2">
      <span className="text-gray-400 text-sm">Upload File:</span>
      <div className="z-10">
        <UploadButton
          endpoint={endpoint}
          onClientUploadComplete={(res) => {
            if (res && res[0]) {
              onUploadComplete(res[0].url);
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

  // --- FORM SUBMIT HANDLERS ---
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

  // --- RENDER LOGIN SCREEN ---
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

  // --- RENDER DASHBOARD ---
  return (
    <div className="max-w-4xl mx-auto pb-20 pt-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Admin <span className="text-nsg-red">Dashboard</span></h1>
      
      {/* TABS NAVIGATION */}
      <div className="flex gap-4 mb-8 overflow-x-auto pb-2 border-b border-gray-800">
        {/* LIVE TAB (Highlight Red) */}
        <button 
          onClick={() => setActiveTab('live')} 
          className={`px-4 py-2 rounded-t-lg font-bold ${activeTab === 'live' ? 'bg-red-600 text-white animate-pulse' : 'text-gray-400'}`}
        >
          🔴 LIVE STUDIO
        </button>
        
        {/* STANDARD TABS */}
        {['blog', 'product', 'podcast', 'trending', 'music'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-t-lg font-bold capitalize ${activeTab === tab ? 'bg-nsg-red text-white' : 'text-gray-400 hover:text-white'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ==========================
          TAB 1: LIVE STUDIO
         ========================== */}
      {activeTab === 'live' && (
        <div className="bg-nsg-gray p-8 rounded-lg border border-red-900 shadow-[0_0_20px_rgba(255,0,0,0.2)]">
          <h2 className="text-3xl font-bold mb-6 text-white flex items-center gap-2">
            🔴 Live Broadcast Control
          </h2>
          
          <div className="space-y-6">
             {/* Inputs */}
             <div>
               <label className="text-gray-400 text-sm">Broadcast Title</label>
               <input 
                 className="w-full bg-black border border-gray-700 p-3 rounded text-white mt-1" 
                 placeholder="e.g. Friday Night Freestyle Session" 
                 value={liveTitle} 
                 onChange={e => setLiveTitle(e.target.value)} 
               />
             </div>
             <div>
               <label className="text-gray-400 text-sm">YouTube Live Link</label>
               <input 
                 className="w-full bg-black border border-gray-700 p-3 rounded text-white mt-1" 
                 placeholder="Paste YouTube URL here..." 
                 value={liveUrl} 
                 onChange={e => setLiveUrl(e.target.value)} 
               />
             </div>

             {/* Toggle Button */}
             <div className="pt-4 border-t border-gray-700">
               {!isLive ? (
                 <button 
                   onClick={() => toggleLiveStatus(true)}
                   className="w-full py-6 bg-green-600 hover:bg-green-500 text-white font-black text-2xl rounded shadow-lg transition transform hover:scale-105"
                 >
                   GO LIVE 📡
                 </button>
               ) : (
                 <div className="text-center space-y-4">
                   <div className="bg-red-600 text-white font-bold py-2 px-4 inline-block rounded animate-pulse">
                     ● CURRENTLY ON AIR
                   </div>
                   <button 
                     onClick={() => toggleLiveStatus(false)}
                     className="w-full py-4 bg-gray-800 hover:bg-gray-700 text-white font-bold text-xl rounded border border-gray-600"
                   >
                     End Broadcast ⏹
                   </button>
                 </div>
               )}
             </div>
             
             <p className="text-center text-xs text-gray-500 mt-4">
               When you click "GO LIVE", a video player will automatically appear on the website homepage and the background music will pause.
             </p>
          </div>
        </div>
      )}

      {/* ==========================
          TAB 2: MUSIC PLAYLIST
         ========================== */}
      {activeTab === 'music' && (
        <div className="space-y-8">
          
          {/* Upload Section */}
          <div className="bg-nsg-gray p-6 rounded-lg border border-gray-800">
            <h2 className="text-2xl font-bold mb-4">📤 Upload to Radio</h2>
            <div className="space-y-4">
              <label className="text-sm text-gray-400">Step 1: Enter Track Name</label>
              <input 
                className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
                placeholder="e.g. Pooh Shiesty - FDO" 
                value={newTrackName}
                onChange={e => setNewTrackName(e.target.value)}
              />
              
              <label className="text-sm text-gray-400 mt-4 block">Step 2: Upload MP3</label>
              <NSGUploadBtn 
                endpoint="audioUploader" 
                onUploadComplete={onSongUploadComplete} 
              />
              
              {newTrackUrl && <p className="text-green-500 text-sm">✅ File Ready: {newTrackUrl}</p>}
              
              <button 
                onClick={handleAddToPlaylist}
                className="bg-white text-black font-bold px-6 py-2 rounded hover:bg-gray-200 w-full mt-4"
              >
                Add to Playlist (Manual Save)
              </button>
            </div>
          </div>

          {/* Playlist List */}
          <div className="bg-nsg-gray p-6 rounded-lg border border-gray-800">
            <h2 className="text-2xl font-bold mb-4">🎵 Playlist ({musicCatalog.length} songs)</h2>
            <div className="space-y-2">
              {musicCatalog.map((track) => (
                <div key={track._id} className="flex justify-between items-center p-3 rounded border border-gray-700 bg-black">
                  <div>
                    <h3 className="font-bold text-white">{track.name}</h3>
                    <p className="text-xs text-gray-500">Uploaded: {new Date(track.uploadedAt).toLocaleDateString()}</p>
                  </div>
                  <button 
                    onClick={() => handleDeleteTrack(track._id)}
                    className="px-3 py-1 bg-red-900 text-white text-xs rounded hover:bg-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {musicCatalog.length === 0 && <p className="text-gray-500">No tracks uploaded yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* ==========================
          TAB 3: BLOG POSTS
         ========================== */}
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

      {/* ==========================
          TAB 4: SHOP PRODUCTS
         ========================== */}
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
            onUploadComplete={(url: any) => setProductForm({...productForm, image: url})} 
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

      {/* ==========================
          TAB 5: PODCAST
         ========================== */}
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
            onUploadComplete={(url: any) => setPodcastForm({...podcastForm, audioUrl: url})} 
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

      {/* ==========================
          TAB 6: TRENDING
         ========================== */}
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
    </div>
  );
}