'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { UploadButton } from "../utils/uploadthing";
import { siteConfig } from '@/lib/site-config';

export default function AdminDashboard() {
  // =========================================================================
  // 1. CONFIGURATION & STATE
  // =========================================================================

  // --- Auth ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');

  // --- Dynamic Tabs (White Label) ---
  const allTabs = [
    { id: 'live', label: '🔴 Live', enabled: siteConfig.features.liveStream },
    { id: 'videos', label: '📹 Videos', enabled: siteConfig.features.videos },
    { id: 'inbox', label: '📥 Inbox', enabled: siteConfig.features.submissions },
    { id: 'music', label: '🎵 Music', enabled: siteConfig.features.music },
    { id: 'events', label: '🗓 Events', enabled: siteConfig.features.events },
    { id: 'blog', label: '📝 Blog', enabled: siteConfig.features.blog },
    { id: 'product', label: '👕 Shop', enabled: siteConfig.features.shop },
    { id: 'podcast', label: '🎙 Pod', enabled: siteConfig.features.podcast },
    { id: 'trending', label: '🔥 Trend', enabled: siteConfig.features.trending },
    { id: 'subs', label: '✉️ Subs', enabled: true },
  ];

  // Filter tabs based on config
  const activeTabs = allTabs.filter(tab => tab.enabled);
  const [activeTab, setActiveTab] = useState(activeTabs[0]?.id || 'subs');

  // --- Data Lists (Inventory) ---
  const [musicCatalog, setMusicCatalog] = useState<any[]>([]);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [postsList, setPostsList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [episodesList, setEpisodesList] = useState<any[]>([]);
  const [trendingList, setTrendingList] = useState<any[]>([]);
  const [subscribersList, setSubscribersList] = useState<any[]>([]);
  const [videosList, setVideosList] = useState<any[]>([]);
  const [submissionsList, setSubmissionsList] = useState<any[]>([]);

  // --- Live State ---
  const [isLive, setIsLive] = useState(false);
  const [liveUrl, setLiveUrl] = useState('');
  const [liveTitle, setLiveTitle] = useState('');

  // --- Forms State ---
  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackUrl, setNewTrackUrl] = useState('');
  
  const [eventForm, setEventForm] = useState({ 
    title: '', 
    date: '', 
    location: '', 
    description: '', 
    ticketLink: '', 
    flyerUrl: '' 
  });

  // --- BLOG FORM (Updated with Cover Image) ---
  const [blogForm, setBlogForm] = useState({ 
    title: '', 
    content: '', 
    category: 'News', 
    slug: '',
    coverImage: '' 
  });

  // --- PRODUCT FORM (With Edit Support & Variants) ---
  const [editingId, setEditingId] = useState<string | null>(null); // Tracks if we are editing
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0, // Base display price
    image: '',
    variants: [] as { name: string; price: number; printfulVariantId: string }[]
  });
  // Temp state for adding a single variant
  const [tempVariant, setTempVariant] = useState({ name: '', price: 0, printfulVariantId: '' });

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

  const [videoForm, setVideoForm] = useState({ 
    title: '', 
    artist: '', 
    youtubeUrl: '' 
  });

  // =========================================================================
  // 2. DATA FETCHING
  // =========================================================================

  useEffect(() => {
    if (isAuthenticated) {
      refreshAllData();
    }
  }, [isAuthenticated]);

  const refreshAllData = () => {
    // Only fetch enabled features to be efficient
    if (siteConfig.features.liveStream) {
      fetch('/api/live').then(res => res.json()).then(data => { 
        setIsLive(data.isLive); 
        setLiveUrl(data.videoUrl || ''); 
        setLiveTitle(data.title || ''); 
      }).catch(() => {});
    }

    if (siteConfig.features.music) {
      fetch('/api/music').then(res => res.json()).then(data => {
        if (Array.isArray(data)) setMusicCatalog(data);
      });
    }

    if (siteConfig.features.events) {
      fetch('/api/events').then(res => res.json()).then(data => {
        if (Array.isArray(data)) setEventsList(data);
      });
    }

    if (siteConfig.features.blog) {
      fetch('/api/posts').then(res => res.json()).then(data => {
        if (data.success && Array.isArray(data.data)) setPostsList(data.data);
      });
    }

    if (siteConfig.features.shop) {
      fetch('/api/products').then(res => res.json()).then(data => {
        if (data.success && Array.isArray(data.data)) setProductsList(data.data);
      });
    }

    if (siteConfig.features.podcast) {
      fetch('/api/episodes').then(res => res.json()).then(data => {
        if (data.success && Array.isArray(data.data)) setEpisodesList(data.data);
      });
    }

    if (siteConfig.features.trending) {
      fetch('/api/trending').then(res => res.json()).then(data => {
        if (data.success && Array.isArray(data.data)) setTrendingList(data.data);
      });
    }

    if (siteConfig.features.videos) {
      fetch('/api/videos').then(res => res.json()).then(data => {
        if (data.success && Array.isArray(data.data)) setVideosList(data.data);
      });
    }

    if (siteConfig.features.submissions) {
      fetch('/api/submissions').then(res => res.json()).then(data => {
        if (data.success && Array.isArray(data.data)) setSubmissionsList(data.data);
      });
    }

    // Always fetch subscribers
    fetch('/api/subscribe').then(res => res.json()).then(data => {
      if (data.success && Array.isArray(data.data)) setSubscribersList(data.data);
    }).catch(() => {});
  };

  const handleLogin = () => {
    if (password === 'nsg2026') {
      setIsAuthenticated(true);
    } else {
      alert('Wrong password');
    }
  };

  // =========================================================================
  // 3. HANDLERS
  // =========================================================================

  // Generic Submit Handler
  const submit = async (endpoint: string, data: any, reset: any) => {
    try {
      await axios.post(endpoint, data);
      alert('Success!');
      reset();
      refreshAllData();
    } catch (e) {
      alert('Error submitting data. Check console.');
      console.error(e);
    }
  };

  // Generic Delete Handler
  const remove = async (endpoint: string, id: string) => {
    if (confirm("Are you sure you want to delete this?")) {
      try {
        await axios.delete(`${endpoint}?id=${id}`);
        refreshAllData();
      } catch (e) {
        alert('Error deleting item');
      }
    }
  };

  // Special Handler: Live
  const toggleLiveStatus = async (goLive: boolean) => {
    try {
      await axios.post('/api/live', { 
        isLive: goLive, 
        videoUrl: liveUrl, 
        title: liveTitle || "Live Stream" 
      });
      setIsLive(goLive);
      alert(goLive ? "🔴 YOU ARE LIVE!" : "✅ Broadcast Ended.");
    } catch (e) {
      alert("Error updating live status");
    }
  };

  // Special Handler: Music Upload
  const onSongUploadComplete = async (url: string) => {
    setNewTrackUrl(url);
    if (newTrackName) {
      try {
        await axios.post('/api/music', { name: newTrackName, url: url });
        alert("✅ Track Added!");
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

  // Special Handler: Manual Music Add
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

  // --- HELPER: AUTO-GENERATE SLUG ---
  const handleTitleChange = (e: any) => {
    const title = e.target.value;
    const generatedSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    setBlogForm({ 
      ...blogForm, 
      title: title, 
      slug: generatedSlug 
    });
  };

  // --- NEW: EDIT PRODUCT HANDLERS ---
  const handleEditProduct = (product: any) => {
    setEditingId(product._id);
    setProductForm({
      name: product.name,
      description: product.description,
      // Convert cents back to display price
      price: product.price ? product.price / 100 : 0, 
      image: product.image,
      // Clone variants so we don't mutate state directly
      variants: product.variants ? product.variants.map((v: any) => ({ ...v })) : []
    });
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setProductForm({ name: '', price: 0, description: '', image: '', variants: [] });
  };

  const saveProduct = async () => {
    try {
      const payload = {
        ...productForm,
        price: productForm.price * 100, // Convert to cents
        _id: editingId // Include ID if editing (backend needs this)
      };

      if (editingId) {
        // Update existing (PUT)
        await axios.put('/api/products', payload);
        alert('✅ Product Updated!');
      } else {
        // Create new (POST)
        await axios.post('/api/products', payload);
        alert('✅ Product Created!');
      }
      
      cancelEdit(); // Reset form
      refreshAllData();
    } catch (e: any) {
      alert(`Error saving product: ${e.response?.data?.error || e.message}`);
    }
  };

  // --- VARIANT HANDLER ---
  const addVariant = () => {
    if (!tempVariant.name || !tempVariant.printfulVariantId) return alert("Fill in variant info");
    setProductForm({
      ...productForm,
      variants: [...productForm.variants, { ...tempVariant, price: tempVariant.price * 100 }] // Store in cents
    });
    setTempVariant({ name: '', price: 0, printfulVariantId: '' }); // Reset temp inputs
  };

  const removeVariant = (index: number) => {
    const updated = [...productForm.variants];
    updated.splice(index, 1);
    setProductForm({ ...productForm, variants: updated });
  };

  // =========================================================================
  // 4. SHARED UI HELPERS
  // =========================================================================

  const inputStyle = "w-full bg-black border border-gray-700 p-4 rounded-lg text-white text-base focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition mb-4";
  const labelStyle = "text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block ml-1";

  const MediaUploadBtn = ({ endpoint, onComplete }: any) => (
    <div className="bg-black border border-gray-700 p-4 rounded-xl flex flex-col gap-3 justify-center items-center my-2 text-center mb-4">
      <span className="text-gray-400 text-sm uppercase tracking-widest font-bold">
        Tap to Upload File
      </span>
      <div className="z-10 w-full">
        <UploadButton
          endpoint={endpoint}
          onClientUploadComplete={(res) => {
            if (res && res[0]) {
              onComplete(res[0].url);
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

  const ListItem = ({ title, subtitle, onDelete, onEdit }: any) => (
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
      <div className="flex gap-2">
        {onEdit && (
          <button 
            onClick={onEdit} 
            className="px-4 py-2 bg-blue-900/30 text-blue-500 rounded-lg text-xs font-bold border border-blue-900 hover:bg-blue-900 hover:text-white transition"
          >
            EDIT
          </button>
        )}
        <button
          onClick={onDelete}
          className="px-4 py-2 bg-red-900/30 text-red-500 rounded-lg text-xs font-bold border border-red-900 hover:bg-red-900 hover:text-white transition"
        >
          DEL
        </button>
      </div>
    </div>
  );

  // =========================================================================
  // 5. MAIN RENDER
  // =========================================================================

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-4">
        <div className="bg-gray-900 w-full max-w-sm p-8 rounded-2xl border border-gray-800 shadow-2xl">
          <h1 className="text-2xl font-black text-center mb-6 text-white uppercase tracking-tighter">
            {siteConfig.name} <span className="text-red-600">Admin</span>
          </h1>
          <input
            type="password"
            placeholder="Enter Password"
            className={inputStyle}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            onClick={handleLogin}
            className="w-full bg-red-600 text-white font-bold py-4 rounded-lg mt-4 text-lg active:scale-95 transition"
          >
            UNLOCK SYSTEM
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-32">
      
      {/* --- STICKY HEADER --- */}
      <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-gray-800 pt-4 pb-0">
        <div className="px-4 flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">
            {siteConfig.name} <span className="text-red-600">Admin</span>
          </h1>
          
          {/* Live Status Badge */}
          {siteConfig.features.liveStream && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${isLive ? 'bg-red-900/50 text-red-500 border border-red-500' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}>
              <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`}></span>
              {isLive ? 'ON AIR' : 'OFFLINE'}
            </div>
          )}
        </div>

        {/* Dynamic Scrollable Tabs */}
        <div className="flex overflow-x-auto gap-2 px-4 pb-0 no-scrollbar">
          {activeTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap px-5 py-3 border-b-2 font-bold text-sm capitalize transition-all
                ${activeTab === tab.id 
                  ? 'border-red-600 text-white' 
                  : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* --- CONTENT AREA --- */}
      <div className="p-4 max-w-2xl mx-auto mt-4 space-y-8">

        {/* 1. LIVE STUDIO */}
        {activeTab === 'live' && (
          <div className="bg-gray-900 p-6 rounded-2xl border border-red-900/50 shadow-lg animate-in fade-in">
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

        {/* 2. VIDEOS MANAGER */}
        {activeTab === 'videos' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Add Music Video</h2>
              <label className={labelStyle}>Video Title</label>
              <input className={inputStyle} value={videoForm.title} onChange={e => setVideoForm({...videoForm, title: e.target.value})} />
              <label className={labelStyle}>Artist</label>
              <input className={inputStyle} value={videoForm.artist} onChange={e => setVideoForm({...videoForm, artist: e.target.value})} />
              <label className={labelStyle}>YouTube URL</label>
              <input className={inputStyle} value={videoForm.youtubeUrl} onChange={e => setVideoForm({...videoForm, youtubeUrl: e.target.value})} />
              <button 
                onClick={() => submit('/api/videos', videoForm, () => setVideoForm({ title: '', artist: '', youtubeUrl: '' }))} 
                className="w-full bg-red-600 text-white font-bold py-4 rounded-xl text-lg hover:brightness-110 transition"
              >
                ADD VIDEO
              </button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Gallery ({videosList.length})</h2>
              {videosList.length === 0 && <p className="text-gray-500 text-center">No videos found.</p>}
              {videosList.map(v => (
                <ListItem 
                  key={v._id} 
                  title={v.title} 
                  subtitle={v.artist} 
                  onDelete={() => remove('/api/videos', v._id)} 
                />
              ))}
            </div>
          </div>
        )}

        {/* 3. INBOX / SUBMISSIONS */}
        {activeTab === 'inbox' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Submissions ({submissionsList.length})</h2>
              <div className="space-y-4">
                {submissionsList.length === 0 && <p className="text-gray-500 text-center">No new submissions.</p>}
                {submissionsList.map(sub => (
                  <div key={sub._id} className="bg-black p-5 rounded-xl border border-gray-800">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-white text-lg">{sub.artistName} - {sub.songTitle}</h3>
                        <p className="text-sm text-gray-400">{sub.email}</p>
                      </div>
                      <button 
                        onClick={() => remove('/api/submissions', sub._id)} 
                        className="text-red-500 text-xs font-bold border border-red-500 px-3 py-1 rounded hover:bg-red-500 hover:text-white transition"
                      >
                        DELETE
                      </button>
                    </div>
                    <div className="bg-gray-800 p-3 rounded text-sm text-blue-400 break-all mb-2">
                      <a href={sub.link} target="_blank" rel="noreferrer">🔗 {sub.link}</a>
                    </div>
                    {sub.description && (
                      <p className="text-sm text-gray-300 italic border-l-2 border-gray-600 pl-3">
                        {sub.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. EVENTS MANAGER */}
        {activeTab === 'events' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Add Event</h2>
              <label className={labelStyle}>Title</label>
              <input className={inputStyle} value={eventForm.title} onChange={e => setEventForm({...eventForm, title: e.target.value})} />
              <label className={labelStyle}>Date</label>
              <input type="date" className={inputStyle} value={eventForm.date} onChange={e => setEventForm({...eventForm, date: e.target.value})} />
              <label className={labelStyle}>Location</label>
              <input className={inputStyle} value={eventForm.location} onChange={e => setEventForm({...eventForm, location: e.target.value})} />
              <label className={labelStyle}>Tickets</label>
              <input className={inputStyle} value={eventForm.ticketLink} onChange={e => setEventForm({...eventForm, ticketLink: e.target.value})} />
              <label className={labelStyle}>Flyer</label>
              <MediaUploadBtn endpoint="imageUploader" onComplete={(url: any) => setEventForm({...eventForm, flyerUrl: url})} />
              <button 
                onClick={() => submit('/api/events', eventForm, () => setEventForm({ title: '', date: '', location: '', description: '', ticketLink: '', flyerUrl: '' }))} 
                className="w-full bg-red-600 text-white font-bold py-4 rounded-xl text-lg hover:brightness-110 transition"
              >
                POST EVENT
              </button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Upcoming ({eventsList.length})</h2>
              {eventsList.map(e => (
                <ListItem 
                  key={e._id} 
                  title={e.title} 
                  subtitle={`${new Date(e.date).toLocaleDateString()} - ${e.location}`} 
                  onDelete={() => remove('/api/events', e._id)} 
                />
              ))}
            </div>
          </div>
        )}

        {/* 5. MUSIC MANAGER */}
        {activeTab === 'music' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Upload Track</h2>
              <label className={labelStyle}>Name</label>
              <input className={inputStyle} value={newTrackName} onChange={e => setNewTrackName(e.target.value)} placeholder="Artist - Song Title" />
              <label className={labelStyle}>File</label>
              <MediaUploadBtn endpoint="audioUploader" onComplete={onSongUploadComplete} />
              {newTrackUrl && <p className="text-green-500 text-sm text-center font-bold mb-2">✅ Ready</p>}
              <button onClick={handleAddToPlaylist} className="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-gray-200">Manual Add</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Playlist ({musicCatalog.length})</h2>
              {musicCatalog.map(m => (
                <ListItem 
                  key={m._id} 
                  title={m.name} 
                  subtitle={new Date(m.uploadedAt).toLocaleDateString()} 
                  onDelete={() => remove('/api/music', m._id)} 
                />
              ))}
            </div>
          </div>
        )}

        {/* 6. BLOG MANAGER (Updated) */}
        {activeTab === 'blog' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">New Article</h2>
              
              <label className={labelStyle}>Title</label>
              <input className={inputStyle} value={blogForm.title} onChange={handleTitleChange} placeholder="Article Headline" />
              
              <label className={labelStyle}>Slug (URL Friendly)</label>
              <input className={inputStyle} value={blogForm.slug} onChange={e => setBlogForm({...blogForm, slug: e.target.value})} placeholder="e.g. top-5-rappers" />
              
              <label className={labelStyle}>Category</label>
              <select className={inputStyle} value={blogForm.category} onChange={e => setBlogForm({...blogForm, category: e.target.value})}>
                <option>News</option>
                <option>Review</option>
                <option>Editorial</option>
                <option>Interview</option>
              </select>

              <label className={labelStyle}>Cover Image</label>
              {blogForm.coverImage && (
                <div className="mb-4">
                  <img src={blogForm.coverImage} alt="Preview" className="w-full h-40 object-cover rounded border border-gray-700" />
                </div>
              )}
              <MediaUploadBtn endpoint="imageUploader" onComplete={(url: any) => setBlogForm({...blogForm, coverImage: url})} />
              
              <label className={labelStyle}>Content</label>
              <textarea className={`${inputStyle} h-60`} value={blogForm.content} onChange={e => setBlogForm({...blogForm, content: e.target.value})} placeholder="Write your article here..." />
              
              <button 
                onClick={() => submit('/api/posts', blogForm, () => setBlogForm({ title: '', content: '', category: 'News', slug: '', coverImage: '' }))} 
                className="w-full bg-red-600 text-white font-bold py-4 rounded-xl text-lg hover:brightness-110 transition"
              >
                PUBLISH POST
              </button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Published ({postsList.length})</h2>
              {postsList.map(p => (
                <ListItem 
                  key={p._id} 
                  title={p.title} 
                  subtitle={p.category} 
                  onDelete={() => remove('/api/posts', p._id)} 
                />
              ))}
            </div>
          </div>
        )}

        {/* 7. PRODUCTS MANAGER (UPDATED: Edit + Variants) */}
        {activeTab === 'product' && (
          <div className="space-y-6 animate-in fade-in">
            <div className={`p-6 rounded-2xl border ${editingId ? 'bg-blue-900/10 border-blue-600' : 'bg-gray-900 border-gray-800'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Product' : 'New Product'}</h2>
                {editingId && <button onClick={cancelEdit} className="text-sm text-gray-400 underline hover:text-white">Cancel Edit</button>}
              </div>
              
              <label className={labelStyle}>Product Name</label>
              <input className={inputStyle} value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} placeholder="e.g. Premium Tee" />
              
              <label className={labelStyle}>Description</label>
              <input className={inputStyle} value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} />
              
              <label className={labelStyle}>Display Price ($)</label>
              <input type="number" className={inputStyle} value={productForm.price || ''} onChange={e => setProductForm({...productForm, price: Number(e.target.value)})} placeholder="28.50" />
              
              <label className={labelStyle}>Product Image</label>
              {productForm.image && (
                <div className="mb-4">
                  <img src={productForm.image} alt="Preview" className="w-20 h-20 object-cover rounded border border-gray-700" />
                </div>
              )}
              <MediaUploadBtn endpoint="imageUploader" onComplete={(url: any) => setProductForm({...productForm, image: url})} />

              {/* VARIANTS SECTION */}
              <div className="bg-black/50 p-4 rounded-xl border border-gray-700 mb-6">
                <h3 className="text-sm font-bold text-white mb-3 uppercase">Add Sizes / Colors</h3>
                
                <div className="grid grid-cols-2 gap-2">
                   <div>
                     <label className="text-xs text-gray-500">Variant Name</label>
                     <input className="w-full bg-gray-800 text-white p-2 rounded text-sm border border-gray-600" placeholder="Black / S" value={tempVariant.name} onChange={e => setTempVariant({...tempVariant, name: e.target.value})} />
                   </div>
                   <div>
                     <label className="text-xs text-gray-500">Price ($)</label>
                     <input type="number" className="w-full bg-gray-800 text-white p-2 rounded text-sm border border-gray-600" placeholder="28.50" value={tempVariant.price || ''} onChange={e => setTempVariant({...tempVariant, price: Number(e.target.value)})} />
                   </div>
                </div>
                <div className="mt-2">
                   <label className="text-xs text-gray-500">Printful Sync ID (Numeric)</label>
                   <input className="w-full bg-gray-800 text-white p-2 rounded text-sm border border-gray-600" placeholder="e.g. 12345678" value={tempVariant.printfulVariantId} onChange={e => setTempVariant({...tempVariant, printfulVariantId: e.target.value})} />
                </div>
                
                <button onClick={addVariant} className="mt-3 w-full bg-gray-700 text-white text-xs font-bold py-2 rounded hover:bg-gray-600 transition">
                  + Add Variant to List
                </button>

                {/* List of added variants */}
                <div className="mt-4 space-y-1">
                  {productForm.variants.map((v, i) => (
                    <div key={i} className="flex justify-between text-xs text-gray-400 bg-gray-800 p-2 rounded items-center">
                      <span>{v.name} (${v.price / 100}) - ID: {v.printfulVariantId}</span>
                      <button onClick={() => removeVariant(i)} className="text-red-500 font-bold hover:text-white px-2">✕</button>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                onClick={saveProduct} 
                className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}
              >
                {editingId ? 'UPDATE PRODUCT' : 'SAVE PRODUCT'}
              </button>
            </div>

            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Inventory ({productsList.length})</h2>
              {productsList.map(p => (
                <ListItem 
                  key={p._id} 
                  title={p.name} 
                  subtitle={`$${(p.price/100).toFixed(2)} | ${p.variants?.length || 0} variants`} 
                  onDelete={() => remove('/api/products', p._id)} 
                  onEdit={() => handleEditProduct(p)}
                />
              ))}
            </div>
          </div>
        )}

        {/* 8. PODCAST MANAGER */}
        {activeTab === 'podcast' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Upload Episode</h2>
              <label className={labelStyle}>Title</label>
              <input className={inputStyle} value={podcastForm.title} onChange={e => setPodcastForm({...podcastForm, title: e.target.value})} />
              <label className={labelStyle}>Desc</label>
              <input className={inputStyle} value={podcastForm.description} onChange={e => setPodcastForm({...podcastForm, description: e.target.value})} />
              <label className={labelStyle}>File</label>
              <MediaUploadBtn endpoint="audioUploader" onComplete={(url: any) => setPodcastForm({...podcastForm, audioUrl: url})} />
              {podcastForm.audioUrl && <p className="text-blue-500 text-sm text-center mb-2">✅ Ready</p>}
              <label className={labelStyle}>Duration</label>
              <input className={inputStyle} value={podcastForm.duration} onChange={e => setPodcastForm({...podcastForm, duration: e.target.value})} />
              <button 
                onClick={() => submit('/api/episodes', podcastForm, () => setPodcastForm({ title: '', description: '', audioUrl: '', duration: '' }))} 
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl text-lg"
              >
                UPLOAD
              </button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Episodes ({episodesList.length})</h2>
              {episodesList.map(e => (
                <ListItem 
                  key={e._id} 
                  title={e.title} 
                  subtitle={e.duration} 
                  onDelete={() => remove('/api/episodes', e._id)} 
                />
              ))}
            </div>
          </div>
        )}

        {/* 9. TRENDING MANAGER */}
        {activeTab === 'trending' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Feature Song</h2>
              <label className={labelStyle}>Artist</label>
              <input className={inputStyle} value={trendingForm.artist} onChange={e => setTrendingForm({...trendingForm, artist: e.target.value})} />
              <label className={labelStyle}>Title</label>
              <input className={inputStyle} value={trendingForm.songTitle} onChange={e => setTrendingForm({...trendingForm, songTitle: e.target.value})} />
              <label className={labelStyle}>Link</label>
              <input className={inputStyle} value={trendingForm.link} onChange={e => setTrendingForm({...trendingForm, link: e.target.value})} />
              <button 
                onClick={() => submit('/api/trending', trendingForm, () => setTrendingForm({ artist: '', songTitle: '', link: '' }))} 
                className="w-full bg-purple-600 text-white font-bold py-4 rounded-xl text-lg"
              >
                FEATURE IT
              </button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Featured ({trendingList.length})</h2>
              {trendingList.map(t => (
                <ListItem 
                  key={t._id} 
                  title={t.songTitle} 
                  subtitle={t.artist} 
                  onDelete={() => remove('/api/trending', t._id)} 
                />
              ))}
            </div>
          </div>
        )}

        {/* 10. SUBSCRIBERS LIST */}
        {activeTab === 'subs' && (
          <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-lg animate-in fade-in">
            <h2 className="text-2xl font-black mb-6 text-white uppercase">Email List ({subscribersList.length})</h2>
            <div className="space-y-2">
              {subscribersList.length === 0 && <p className="text-gray-500">No subscribers yet.</p>}
              {subscribersList.map((sub: any) => (
                <div key={sub._id} className="p-3 bg-black border border-gray-800 rounded flex justify-between">
                  <span className="text-white">{sub.email}</span>
                  <span className="text-gray-500 text-xs">{new Date(sub.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}