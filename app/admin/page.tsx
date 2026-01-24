'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { UploadButton } from "../utils/uploadthing";

export default function AdminDashboard() {
  // =========================================================================
  // 1. STATE MANAGEMENT
  // =========================================================================

  // --- Authentication State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  
  // --- Navigation State ---
  const [activeTab, setActiveTab] = useState('live');

  // --- Live Studio State ---
  const [isLive, setIsLive] = useState(false);
  const [liveUrl, setLiveUrl] = useState('');
  const [liveTitle, setLiveTitle] = useState('');

  // --- Content Lists (Inventory) ---
  const [musicCatalog, setMusicCatalog] = useState<any[]>([]);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [postsList, setPostsList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [episodesList, setEpisodesList] = useState<any[]>([]);
  const [trendingList, setTrendingList] = useState<any[]>([]);
  const [subscribersList, setSubscribersList] = useState<any[]>([]);

  // --- Input Forms State ---
  
  // Music Form
  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackUrl, setNewTrackUrl] = useState('');

  // Events Form
  const [eventForm, setEventForm] = useState({
    title: '',
    date: '',
    location: '',
    description: '',
    ticketLink: '',
    flyerUrl: ''
  });

  // Blog Form
  const [blogForm, setBlogForm] = useState({
    title: '',
    content: '',
    category: 'News',
    slug: ''
  });

  // Product Form
  const [productForm, setProductForm] = useState({
    name: '',
    price: 0,
    printfulVariantId: 0,
    description: '',
    image: ''
  });

  // Podcast Form
  const [podcastForm, setPodcastForm] = useState({
    title: '',
    description: '',
    audioUrl: '',
    duration: ''
  });

  // Trending Form
  const [trendingForm, setTrendingForm] = useState({
    artist: '',
    songTitle: '',
    link: ''
  });

  // =========================================================================
  // 2. DATA FETCHING (Load All Content)
  // =========================================================================

  useEffect(() => {
    if (isAuthenticated) {
      refreshAllData();
    }
  }, [isAuthenticated]);

  const refreshAllData = () => {
    // 1. Fetch Live Status
    fetch('/api/live')
      .then(res => res.json())
      .then(data => {
        setIsLive(data.isLive);
        setLiveUrl(data.videoUrl || '');
        setLiveTitle(data.title || '');
      })
      .catch(err => console.error("Live fetch error:", err));

    // 2. Fetch Music Playlist
    fetch('/api/music')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setMusicCatalog(data);
      });

    // 3. Fetch Events
    fetch('/api/events')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setEventsList(data);
      });

    // 4. Fetch Blog Posts
    fetch('/api/posts')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.data)) setPostsList(data.data);
      });

    // 5. Fetch Products
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.data)) setProductsList(data.data);
      });

    // 6. Fetch Episodes
    fetch('/api/episodes')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.data)) setEpisodesList(data.data);
      });

    // 7. Fetch Trending
    fetch('/api/trending')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.data)) setTrendingList(data.data);
      });

    // 8. Fetch Subscribers
    fetch('/api/subscribe')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.data)) setSubscribersList(data.data);
      })
      .catch(() => {
        // Silently fail if API doesn't exist yet
      });
  };

  const handleLogin = () => {
    if (password === 'nsg2026') {
      setIsAuthenticated(true);
    } else {
      alert('Wrong password');
    }
  };

  // =========================================================================
  // 3. EVENT HANDLERS (Create, Update, Delete)
  // =========================================================================

  // --- Live Studio ---
  const toggleLiveStatus = async (goLive: boolean) => {
    try {
      await axios.post('/api/live', {
        isLive: goLive,
        videoUrl: liveUrl,
        title: liveTitle || "Live Podcast"
      });
      setIsLive(goLive);
      if (goLive) {
        alert("🔴 YOU ARE NOW LIVE ON AIR!");
      } else {
        alert("✅ Broadcast Ended.");
      }
    } catch (e) {
      alert("Error updating status");
    }
  };

  // --- Music Manager ---
  const onSongUploadComplete = async (url: string) => {
    setNewTrackUrl(url);
    if (newTrackName) {
      try {
        await axios.post('/api/music', { name: newTrackName, url: url });
        alert("✅ Track Added to Playlist!");
        setNewTrackName('');
        setNewTrackUrl('');
        refreshAllData();
      } catch (e) {
        alert("Error saving song");
      }
    } else {
      alert("⚠️ File uploaded! Please add a name and click 'Manual Add'.");
    }
  };

  const handleAddToPlaylist = async () => {
    if (!newTrackName || !newTrackUrl) return alert("Missing name or file");
    try {
      await axios.post('/api/music', { name: newTrackName, url: newTrackUrl });
      alert("✅ Track Added!");
      setNewTrackName('');
      setNewTrackUrl('');
      refreshAllData();
    } catch (e) {
      alert("Error saving");
    }
  };

  const deleteMusic = async (id: string) => {
    if (confirm("Are you sure you want to delete this track?")) {
      await axios.delete(`/api/music?id=${id}`);
      refreshAllData();
    }
  };

  // --- Events Manager ---
  const submitEvent = async (e: any) => {
    e.preventDefault();
    try {
      await axios.post('/api/events', eventForm);
      alert('Event Added!');
      setEventForm({ title: '', date: '', location: '', description: '', ticketLink: '', flyerUrl: '' });
      refreshAllData();
    } catch (e) {
      alert("Error adding event");
    }
  };

  const deleteEvent = async (id: string) => {
    if (confirm("Delete this event?")) {
      await axios.delete(`/api/events?id=${id}`);
      refreshAllData();
    }
  };

  // --- Blog Manager ---
  const submitBlog = async (e: any) => {
    e.preventDefault();
    try {
      await axios.post('/api/posts', blogForm);
      alert('Article Published!');
      setBlogForm({ title: '', content: '', category: 'News', slug: '' });
      refreshAllData();
    } catch (e) {
      alert("Error publishing");
    }
  };

  const deletePost = async (id: string) => {
    if (confirm("Delete this article?")) {
      try {
        await axios.delete(`/api/posts?id=${id}`);
        refreshAllData();
      } catch (e) {
        alert("Delete API missing for Posts");
      }
    }
  };

  // --- Product Manager ---
  const submitProduct = async (e: any) => {
    e.preventDefault();
    try {
      await axios.post('/api/products', {
        ...productForm,
        price: productForm.price * 100 // Convert to cents
      });
      alert('Product Added!');
      setProductForm({ name: '', price: 0, printfulVariantId: 0, description: '', image: '' });
      refreshAllData();
    } catch (e) {
      alert("Error adding product");
    }
  };

  const deleteProduct = async (id: string) => {
    if (confirm("Delete this product?")) {
      try {
        await axios.delete(`/api/products?id=${id}`);
        refreshAllData();
      } catch (e) {
        alert("Delete API missing for Products");
      }
    }
  };

  // --- Podcast Manager ---
  const submitPodcast = async (e: any) => {
    e.preventDefault();
    try {
      await axios.post('/api/episodes', podcastForm);
      alert('Episode Uploaded!');
      setPodcastForm({ title: '', description: '', audioUrl: '', duration: '' });
      refreshAllData();
    } catch (e) {
      alert("Error uploading episode");
    }
  };

  const deletePodcast = async (id: string) => {
    if (confirm("Delete this episode?")) {
      try {
        await axios.delete(`/api/episodes?id=${id}`);
        refreshAllData();
      } catch (e) {
        alert("Delete API missing for Podcast");
      }
    }
  };

  // --- Trending Manager ---
  const submitTrending = async (e: any) => {
    e.preventDefault();
    try {
      await axios.post('/api/trending', trendingForm);
      alert('Trend Featured!');
      setTrendingForm({ artist: '', songTitle: '', link: '' });
      refreshAllData();
    } catch (e) {
      alert("Error adding trend");
    }
  };

  const deleteTrending = async (id: string) => {
    if (confirm("Remove this trend?")) {
      try {
        await axios.delete(`/api/trending?id=${id}`);
        refreshAllData();
      } catch (e) {
        alert("Delete API missing for Trending");
      }
    }
  };

  // =========================================================================
  // 4. SHARED UI HELPERS (Styles & Components)
  // =========================================================================

  // Common Styles for uniformity
  const inputStyle = "w-full bg-black border border-gray-700 p-4 rounded-lg text-white text-base focus:border-nsg-red focus:ring-1 focus:ring-nsg-red outline-none transition";
  const labelStyle = "text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block ml-1";

  // Reusable Upload Button
  const NSGUploadBtn = ({ endpoint, onUploadComplete }: any) => (
    <div className="bg-black border border-gray-700 p-4 rounded-xl flex flex-col gap-3 justify-center items-center my-2 text-center">
      <span className="text-gray-400 text-sm uppercase tracking-widest font-bold">
        Tap to Upload File
      </span>
      <div className="z-10 w-full">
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
            button: {
              background: "#ff0000",
              color: "white",
              padding: "12px",
              width: "100%",
              fontSize: "16px",
              fontWeight: "bold"
            },
            allowedContent: { color: "#666" }
          }}
        />
      </div>
    </div>
  );

  // Reusable List Item
  const ListItem = ({ title, subtitle, onDelete }: any) => (
    <div className="flex justify-between items-center p-4 rounded-xl bg-black border border-gray-800 animate-in fade-in mb-2">
      <div className="overflow-hidden mr-4">
        <h3 className="font-bold text-white truncate text-sm md:text-base">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-gray-500 mt-1 truncate">
            {subtitle}
          </p>
        )}
      </div>
      <button
        onClick={onDelete}
        className="px-4 py-2 bg-red-900/30 text-red-500 rounded-lg text-xs font-bold border border-red-900 hover:bg-red-900 hover:text-white transition"
      >
        DEL
      </button>
    </div>
  );

  // =========================================================================
  // 5. MAIN RENDER
  // =========================================================================

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-4">
        <div className="bg-nsg-gray w-full max-w-sm p-8 rounded-2xl border border-gray-800 shadow-2xl">
          <h1 className="text-2xl font-black text-center mb-6 text-white uppercase tracking-tighter">
            NSG <span className="text-nsg-red">Admin</span>
          </h1>
          <input
            type="password"
            placeholder="Enter Password"
            className={inputStyle}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            onClick={handleLogin}
            className="w-full bg-nsg-red text-white font-bold py-4 rounded-lg mt-4 text-lg active:scale-95 transition"
          >
            UNLOCK SYSTEM
          </button>
        </div>
      </div>
    );
  }

  // Dashboard Interface
  return (
    <div className="min-h-screen bg-black pb-32">
      
      {/* --- STICKY HEADER --- */}
      <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-gray-800 pt-4 pb-0">
        <div className="px-4 flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">
            Admin <span className="text-nsg-red">Panel</span>
          </h1>
          
          {/* Status Badge */}
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${isLive ? 'bg-red-900/50 text-red-500 border border-red-500' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}>
            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`}></span>
            {isLive ? 'ON AIR' : 'OFFLINE'}
          </div>
        </div>

        {/* Scrollable Tabs */}
        <div className="flex overflow-x-auto gap-2 px-4 pb-0 no-scrollbar">
          {['live', 'events', 'music', 'blog', 'product', 'podcast', 'trending', 'subs'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap px-5 py-3 border-b-2 font-bold text-sm capitalize transition-all
                ${activeTab === tab
                  ? 'border-nsg-red text-white'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="p-4 max-w-2xl mx-auto mt-4 space-y-8">

        {/* 1. LIVE STUDIO TAB */}
        {activeTab === 'live' && (
          <div className="bg-nsg-gray p-6 rounded-2xl border border-red-900/50 shadow-lg animate-in fade-in">
            <h2 className="text-2xl font-black mb-6 text-white uppercase italic">
              Broadcast Control
            </h2>
            <div className="space-y-6">
               <div>
                 <label className={labelStyle}>Broadcast Title</label>
                 <input 
                   className={inputStyle} 
                   value={liveTitle} 
                   onChange={e => setLiveTitle(e.target.value)} 
                   placeholder="e.g. Late Night Mix"
                 />
               </div>
               <div>
                 <label className={labelStyle}>YouTube Live URL</label>
                 <input 
                   className={inputStyle} 
                   value={liveUrl} 
                   onChange={e => setLiveUrl(e.target.value)} 
                   placeholder="https://youtube.com/..."
                 />
               </div>
               
               <div className="pt-2">
                 {!isLive ? (
                   <button 
                     onClick={() => toggleLiveStatus(true)} 
                     className="w-full py-6 bg-green-600 active:bg-green-700 text-white font-black text-2xl rounded-xl shadow-[0_0_20px_rgba(0,255,0,0.3)] transition transform active:scale-95"
                   >
                     GO LIVE 📡
                   </button>
                 ) : (
                   <div className="space-y-4">
                     <div className="bg-red-600 text-white font-bold py-3 px-4 text-center rounded-xl animate-pulse">
                       ● CURRENTLY BROADCASTING
                     </div>
                     <button 
                       onClick={() => toggleLiveStatus(false)} 
                       className="w-full py-4 bg-gray-800 text-white font-bold text-lg rounded-xl border-2 border-gray-600 active:scale-95 transition"
                     >
                       STOP BROADCAST ⏹
                     </button>
                   </div>
                 )}
               </div>
            </div>
          </div>
        )}

        {/* 2. EVENTS TAB */}
        {activeTab === 'events' && (
          <div className="space-y-6 animate-in fade-in">
            <form onSubmit={submitEvent} className="bg-nsg-gray p-6 rounded-2xl border border-gray-800 space-y-5">
              <h2 className="text-xl font-bold mb-2 text-white">Add Upcoming Event</h2>
              
              <div>
                <label className={labelStyle}>Event Title</label>
                <input className={inputStyle} value={eventForm.title} onChange={e => setEventForm({...eventForm, title: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Date</label>
                <input type="date" className={inputStyle} value={eventForm.date} onChange={e => setEventForm({...eventForm, date: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Location</label>
                <input className={inputStyle} value={eventForm.location} onChange={e => setEventForm({...eventForm, location: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Ticket Link</label>
                <input className={inputStyle} value={eventForm.ticketLink} onChange={e => setEventForm({...eventForm, ticketLink: e.target.value})} />
              </div>
              
              <div>
                <label className={labelStyle}>Flyer Image</label>
                <NSGUploadBtn 
                  endpoint="imageUploader" 
                  onUploadComplete={(url: any) => setEventForm({...eventForm, flyerUrl: url})} 
                />
                {eventForm.flyerUrl && <p className="text-green-500 text-sm text-center mt-2">✅ Ready</p>}
              </div>
              
              <button className="w-full bg-nsg-red text-white font-bold py-4 rounded-xl text-lg hover:brightness-110 transition">
                POST EVENT
              </button>
            </form>

            <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Upcoming ({eventsList.length})</h2>
              <div className="space-y-3">
                {eventsList.length === 0 && <p className="text-gray-500 text-center">No upcoming events.</p>}
                {eventsList.map(e => (
                  <ListItem 
                    key={e._id} 
                    title={e.title} 
                    subtitle={`${new Date(e.date).toLocaleDateString()} - ${e.location}`} 
                    onDelete={() => deleteEvent(e._id)} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. MUSIC TAB */}
        {activeTab === 'music' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Upload New Track</h2>
              <div className="space-y-4">
                <div>
                  <label className={labelStyle}>Track Name (Required)</label>
                  <input 
                    className={inputStyle} 
                    value={newTrackName} 
                    onChange={e => setNewTrackName(e.target.value)} 
                    placeholder="Artist - Song Title"
                  />
                </div>
                
                <div>
                  <label className={labelStyle}>Audio File (MP3)</label>
                  <NSGUploadBtn endpoint="audioUploader" onUploadComplete={onSongUploadComplete} />
                </div>

                {newTrackUrl && <p className="text-green-500 text-sm text-center font-bold">✅ File Uploaded & Ready</p>}
                
                <button 
                  onClick={handleAddToPlaylist}
                  className="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-gray-200 mt-2"
                >
                  Manual Add (If Auto-Save Fails)
                </button>
              </div>
            </div>

            <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Playlist ({musicCatalog.length})</h2>
              <div className="space-y-3">
                {musicCatalog.length === 0 && <p className="text-gray-500 text-center">No music yet.</p>}
                {musicCatalog.map(m => (
                  <ListItem 
                    key={m._id} 
                    title={m.name} 
                    subtitle={`Uploaded: ${new Date(m.uploadedAt).toLocaleDateString()}`} 
                    onDelete={() => deleteMusic(m._id)} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. BLOG TAB */}
        {activeTab === 'blog' && (
          <div className="space-y-6 animate-in fade-in">
            <form onSubmit={submitBlog} className="bg-nsg-gray p-6 rounded-2xl border border-gray-800 space-y-5">
              <h2 className="text-xl font-bold mb-2 text-white">New Article</h2>
              <div>
                <label className={labelStyle}>Headline</label>
                <input className={inputStyle} value={blogForm.title} onChange={e => setBlogForm({...blogForm, title: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Slug (URL)</label>
                <input className={inputStyle} value={blogForm.slug} onChange={e => setBlogForm({...blogForm, slug: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Category</label>
                <select className={inputStyle} value={blogForm.category} onChange={e => setBlogForm({...blogForm, category: e.target.value})}>
                  <option>News</option>
                  <option>Review</option>
                  <option>Editorial</option>
                </select>
              </div>
              <div>
                <label className={labelStyle}>Content</label>
                <textarea className={`${inputStyle} h-60`} value={blogForm.content} onChange={e => setBlogForm({...blogForm, content: e.target.value})} />
              </div>
              <button className="w-full bg-nsg-red text-white font-bold py-4 rounded-xl text-lg hover:brightness-110 transition">
                PUBLISH POST
              </button>
            </form>

            <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Published Posts ({postsList.length})</h2>
              <div className="space-y-3">
                {postsList.length === 0 && <p className="text-gray-500 text-center">No articles found.</p>}
                {postsList.map(p => (
                  <ListItem 
                    key={p._id} 
                    title={p.title} 
                    subtitle={`Category: ${p.category}`} 
                    onDelete={() => deletePost(p._id)} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. PRODUCT TAB */}
        {activeTab === 'product' && (
          <div className="space-y-6 animate-in fade-in">
            <form onSubmit={submitProduct} className="bg-nsg-gray p-6 rounded-2xl border border-gray-800 space-y-5">
              <h2 className="text-xl font-bold mb-2 text-white">New Product</h2>
              <div>
                <label className={labelStyle}>Product Name</label>
                <input className={inputStyle} value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Description</label>
                <input className={inputStyle} value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Price ($)</label>
                <input className={inputStyle} type="number" value={productForm.price || ''} onChange={e => setProductForm({...productForm, price: Number(e.target.value)})} />
              </div>
              <div>
                <label className={labelStyle}>Product Image</label>
                <NSGUploadBtn 
                  endpoint="imageUploader" 
                  onUploadComplete={(url: any) => setProductForm({...productForm, image: url})} 
                />
                {productForm.image && <p className="text-green-500 text-sm text-center mt-2">✅ Image Ready</p>}
              </div>
              <div>
                <label className={labelStyle}>Printful Variant ID</label>
                <input className={inputStyle} type="number" value={productForm.printfulVariantId || ''} onChange={e => setProductForm({...productForm, printfulVariantId: Number(e.target.value)})} />
              </div>
              <button className="w-full bg-green-600 text-white font-bold py-4 rounded-xl text-lg hover:bg-green-500 transition">
                ADD TO SHOP
              </button>
            </form>

            <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Inventory ({productsList.length})</h2>
              <div className="space-y-3">
                {productsList.length === 0 && <p className="text-gray-500 text-center">No products found.</p>}
                {productsList.map(p => (
                  <ListItem 
                    key={p._id} 
                    title={p.name} 
                    subtitle={`Price: $${(p.price / 100).toFixed(2)}`} 
                    onDelete={() => deleteProduct(p._id)} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. PODCAST TAB */}
        {activeTab === 'podcast' && (
          <div className="space-y-6 animate-in fade-in">
            <form onSubmit={submitPodcast} className="bg-nsg-gray p-6 rounded-2xl border border-gray-800 space-y-5">
              <h2 className="text-xl font-bold mb-2 text-white">Upload Episode</h2>
              <div>
                <label className={labelStyle}>Episode Title</label>
                <input className={inputStyle} value={podcastForm.title} onChange={e => setPodcastForm({...podcastForm, title: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Description</label>
                <input className={inputStyle} value={podcastForm.description} onChange={e => setPodcastForm({...podcastForm, description: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Audio File</label>
                <NSGUploadBtn 
                  endpoint="audioUploader" 
                  onUploadComplete={(url: any) => setPodcastForm({...podcastForm, audioUrl: url})} 
                />
                {podcastForm.audioUrl && <p className="text-blue-500 text-sm text-center mt-2">✅ Audio Ready</p>}
              </div>
              <div>
                <label className={labelStyle}>Duration</label>
                <input className={inputStyle} value={podcastForm.duration} onChange={e => setPodcastForm({...podcastForm, duration: e.target.value})} />
              </div>
              <button className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl text-lg hover:bg-blue-500 transition">
                UPLOAD EPISODE
              </button>
            </form>

            <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Episodes ({episodesList.length})</h2>
              <div className="space-y-3">
                {episodesList.length === 0 && <p className="text-gray-500 text-center">No episodes found.</p>}
                {episodesList.map(e => (
                  <ListItem 
                    key={e._id} 
                    title={e.title} 
                    subtitle={`Duration: ${e.duration}`} 
                    onDelete={() => deletePodcast(e._id)} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. TRENDING TAB */}
        {activeTab === 'trending' && (
          <div className="space-y-6 animate-in fade-in">
            <form onSubmit={submitTrending} className="bg-nsg-gray p-6 rounded-2xl border border-gray-800 space-y-5">
              <h2 className="text-xl font-bold mb-2 text-white">Feature Song</h2>
              <div>
                <label className={labelStyle}>Artist Name</label>
                <input className={inputStyle} value={trendingForm.artist} onChange={e => setTrendingForm({...trendingForm, artist: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Song Title</label>
                <input className={inputStyle} value={trendingForm.songTitle} onChange={e => setTrendingForm({...trendingForm, songTitle: e.target.value})} />
              </div>
              <div>
                <label className={labelStyle}>Link (Spotify / Apple / YouTube)</label>
                <input className={inputStyle} value={trendingForm.link} onChange={e => setTrendingForm({...trendingForm, link: e.target.value})} />
              </div>
              <button className="w-full bg-purple-600 text-white font-bold py-4 rounded-xl text-lg hover:bg-purple-500 transition">
                FEATURE IT
              </button>
            </form>

            <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Featured ({trendingList.length})</h2>
              <div className="space-y-3">
                {trendingList.length === 0 && <p className="text-gray-500 text-center">No trending items.</p>}
                {trendingList.map(t => (
                  <ListItem 
                    key={t._id} 
                    title={t.songTitle} 
                    subtitle={`Artist: ${t.artist}`} 
                    onDelete={() => deleteTrending(t._id)} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. SUBSCRIBERS TAB */}
        {activeTab === 'subs' && (
          <div className="bg-nsg-gray p-6 rounded-2xl border border-gray-800 shadow-lg animate-in fade-in">
            <h2 className="text-2xl font-black mb-6 text-white uppercase">
              Email List ({subscribersList.length})
            </h2>
            <div className="space-y-2">
              {subscribersList.length === 0 && <p className="text-gray-500">No subscribers yet.</p>}
              {subscribersList.map((sub: any) => (
                <div key={sub._id} className="p-3 bg-black border border-gray-800 rounded flex justify-between">
                  <span className="text-white">{sub.email}</span>
                  <span className="text-gray-500 text-xs">
                    {new Date(sub.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}