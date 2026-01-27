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

  const activeTabs = allTabs.filter(tab => tab.enabled);
  const [activeTab, setActiveTab] = useState(activeTabs[0]?.id || 'subs');

  // --- Data Lists ---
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

  // --- GLOBAL EDIT STATE ---
  const [editingId, setEditingId] = useState<string | null>(null);

  // --- FORMS STATE ---
  const [videoForm, setVideoForm] = useState({ title: '', artist: '', youtubeUrl: '' });
  const [musicForm, setMusicForm] = useState({ name: '', url: '' }); // Replaces simple vars for better edit control
  const [eventForm, setEventForm] = useState({ title: '', date: '', location: '', description: '', ticketLink: '', flyerUrl: '' });
  const [blogForm, setBlogForm] = useState({ title: '', content: '', category: 'News', slug: '', coverImage: '' });
  const [podcastForm, setPodcastForm] = useState({ title: '', description: '', audioUrl: '', duration: '' });
  const [trendingForm, setTrendingForm] = useState({ artist: '', songTitle: '', link: '' });
  
  // Product Form (Complex)
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0, 
    image: '',
    variants: [] as { name: string; price: number; printfulVariantId: string }[]
  });
  const [tempVariant, setTempVariant] = useState({ name: '', price: 0, printfulVariantId: '' });

  // Special Music State (Legacy compatibility)
  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackUrl, setNewTrackUrl] = useState('');

  // =========================================================================
  // 2. DATA FETCHING
  // =========================================================================

  useEffect(() => {
    if (isAuthenticated) refreshAllData();
  }, [isAuthenticated]);

  const refreshAllData = () => {
    if (siteConfig.features.liveStream) fetch('/api/live').then(res => res.json()).then(data => { setIsLive(data.isLive); setLiveUrl(data.videoUrl || ''); setLiveTitle(data.title || ''); }).catch(() => {});
    if (siteConfig.features.music) fetch('/api/music').then(res => res.json()).then(data => { if (Array.isArray(data)) setMusicCatalog(data); });
    if (siteConfig.features.events) fetch('/api/events').then(res => res.json()).then(data => { if (Array.isArray(data)) setEventsList(data); });
    if (siteConfig.features.blog) fetch('/api/posts').then(res => res.json()).then(data => { if (data.success && Array.isArray(data.data)) setPostsList(data.data); });
    if (siteConfig.features.shop) fetch('/api/products').then(res => res.json()).then(data => { if (data.success && Array.isArray(data.data)) setProductsList(data.data); });
    if (siteConfig.features.podcast) fetch('/api/episodes').then(res => res.json()).then(data => { if (data.success && Array.isArray(data.data)) setEpisodesList(data.data); });
    if (siteConfig.features.trending) fetch('/api/trending').then(res => res.json()).then(data => { if (data.success && Array.isArray(data.data)) setTrendingList(data.data); });
    if (siteConfig.features.videos) fetch('/api/videos').then(res => res.json()).then(data => { if (data.success && Array.isArray(data.data)) setVideosList(data.data); });
    if (siteConfig.features.submissions) fetch('/api/submissions').then(res => res.json()).then(data => { if (data.success && Array.isArray(data.data)) setSubmissionsList(data.data); });
    fetch('/api/subscribe').then(res => res.json()).then(data => { if (data.success && Array.isArray(data.data)) setSubscribersList(data.data); }).catch(() => {});
  };

  const handleLogin = () => {
    if (password === 'nsg2026') setIsAuthenticated(true);
    else alert('Wrong password');
  };

  // =========================================================================
  // 3. UNIVERSAL HANDLERS
  // =========================================================================

  const remove = async (endpoint: string, id: string) => {
    if (confirm("Are you sure? This cannot be undone.")) {
      try {
        await axios.delete(`${endpoint}?id=${id}`);
        refreshAllData();
      } catch (e) { alert('Error deleting item'); }
    }
  };

  // =========================================================================
  // 4. SPECIFIC TAB HANDLERS (Create + Edit)
  // =========================================================================

  // --- VIDEO HANDLERS ---
  const handleEditVideo = (v: any) => {
    setEditingId(v._id);
    setVideoForm({ title: v.title, artist: v.artist, youtubeUrl: v.youtubeUrl });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const saveVideo = async () => {
    try {
      const payload = { ...videoForm, _id: editingId };
      if (editingId) await axios.put('/api/videos', payload);
      else await axios.post('/api/videos', payload);
      setEditingId(null); setVideoForm({ title: '', artist: '', youtubeUrl: '' });
      alert('✅ Video Saved'); refreshAllData();
    } catch (e) { alert('Error saving video'); }
  };

  // --- MUSIC HANDLERS ---
  const handleEditMusic = (m: any) => {
    setEditingId(m._id);
    setNewTrackName(m.name);
    setNewTrackUrl(m.url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const saveMusic = async () => {
    if (!newTrackName || !newTrackUrl) return alert("Missing name or file");
    try {
      const payload = { name: newTrackName, url: newTrackUrl, _id: editingId };
      if (editingId) await axios.put('/api/music', payload);
      else await axios.post('/api/music', payload);
      setEditingId(null); setNewTrackName(''); setNewTrackUrl('');
      alert('✅ Track Saved'); refreshAllData();
    } catch (e) { alert('Error saving music'); }
  };
  const onSongUploadComplete = (url: string) => setNewTrackUrl(url);

  // --- EVENT HANDLERS ---
  const handleEditEvent = (ev: any) => {
    setEditingId(ev._id);
    setEventForm({ title: ev.title, date: ev.date.split('T')[0], location: ev.location, description: ev.description || '', ticketLink: ev.ticketLink, flyerUrl: ev.flyerUrl });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const saveEvent = async () => {
    try {
      const payload = { ...eventForm, _id: editingId };
      if (editingId) await axios.put('/api/events', payload);
      else await axios.post('/api/events', payload);
      setEditingId(null); setEventForm({ title: '', date: '', location: '', description: '', ticketLink: '', flyerUrl: '' });
      alert('✅ Event Saved'); refreshAllData();
    } catch (e) { alert('Error saving event'); }
  };

  // --- BLOG HANDLERS ---
  const handleEditPost = (p: any) => {
    setEditingId(p._id);
    setBlogForm({ title: p.title, content: p.content, category: p.category, slug: p.slug, coverImage: p.coverImage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleTitleChange = (e: any) => {
    const title = e.target.value;
    const generatedSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    setBlogForm({ ...blogForm, title: title, slug: generatedSlug });
  };
  const savePost = async () => {
    try {
      const payload = { ...blogForm, _id: editingId };
      if (editingId) await axios.put('/api/posts', payload);
      else await axios.post('/api/posts', payload);
      setEditingId(null); setBlogForm({ title: '', content: '', category: 'News', slug: '', coverImage: '' });
      alert('✅ Post Saved'); refreshAllData();
    } catch (e) { alert('Error saving post'); }
  };

  // --- PODCAST HANDLERS ---
  const handleEditPodcast = (ep: any) => {
    setEditingId(ep._id);
    setPodcastForm({ title: ep.title, description: ep.description, audioUrl: ep.audioUrl, duration: ep.duration });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const savePodcast = async () => {
    try {
      const payload = { ...podcastForm, _id: editingId };
      if (editingId) await axios.put('/api/episodes', payload);
      else await axios.post('/api/episodes', payload);
      setEditingId(null); setPodcastForm({ title: '', description: '', audioUrl: '', duration: '' });
      alert('✅ Episode Saved'); refreshAllData();
    } catch (e) { alert('Error saving episode'); }
  };

  // --- TRENDING HANDLERS ---
  const handleEditTrending = (t: any) => {
    setEditingId(t._id);
    setTrendingForm({ artist: t.artist, songTitle: t.songTitle, link: t.link });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const saveTrending = async () => {
    try {
      const payload = { ...trendingForm, _id: editingId };
      if (editingId) await axios.put('/api/trending', payload);
      else await axios.post('/api/trending', payload);
      setEditingId(null); setTrendingForm({ artist: '', songTitle: '', link: '' });
      alert('✅ Trending Item Saved'); refreshAllData();
    } catch (e) { alert('Error saving trending'); }
  };

  // --- PRODUCT HANDLERS ---
  const handleEditProduct = (product: any) => {
    setEditingId(product._id);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price ? product.price / 100 : 0, 
      image: product.image,
      variants: product.variants ? product.variants.map((v: any) => ({ ...v })) : []
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const saveProduct = async () => {
    try {
      const payload = { ...productForm, price: productForm.price * 100, _id: editingId };
      if (editingId) await axios.put('/api/products', payload);
      else await axios.post('/api/products', payload);
      setEditingId(null); setProductForm({ name: '', description: '', price: 0, image: '', variants: [] });
      alert('✅ Product Saved'); refreshAllData();
    } catch (e: any) { alert(`Error saving product: ${e.response?.data?.error || e.message}`); }
  };
  const addVariant = () => {
    if (!tempVariant.name || !tempVariant.printfulVariantId) return alert("Fill in variant info");
    setProductForm({ ...productForm, variants: [...productForm.variants, { ...tempVariant, price: tempVariant.price * 100 }] });
    setTempVariant({ name: '', price: 0, printfulVariantId: '' });
  };
  const removeVariant = (index: number) => {
    const updated = [...productForm.variants];
    updated.splice(index, 1);
    setProductForm({ ...productForm, variants: updated });
  };

  // --- LIVE HANDLER (Toggle Only) ---
  const toggleLiveStatus = async (goLive: boolean) => {
    try {
      await axios.post('/api/live', { isLive: goLive, videoUrl: liveUrl, title: liveTitle || "Live Stream" });
      setIsLive(goLive);
      alert(goLive ? "🔴 LIVE!" : "✅ Broadcast Ended.");
    } catch (e) { alert("Error updating live status"); }
  };

  // =========================================================================
  // 5. SHARED UI HELPERS
  // =========================================================================

  const inputStyle = "w-full bg-black border border-gray-700 p-4 rounded-lg text-white text-base focus:border-red-600 outline-none mb-4";
  const labelStyle = "text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block ml-1";

  const MediaUploadBtn = ({ endpoint, onComplete }: any) => (
    <div className="bg-black border border-gray-700 p-4 rounded-xl flex flex-col gap-3 justify-center items-center my-2 text-center mb-4">
      <span className="text-gray-400 text-sm uppercase tracking-widest font-bold">Tap to Upload File</span>
      <div className="z-10 w-full">
        <UploadButton
          endpoint={endpoint}
          onClientUploadComplete={(res) => { if (res && res[0]) onComplete(res[0].url); }}
          onUploadError={(error: Error) => alert(`Upload Error: ${error.message}`)}
          appearance={{ button: { background: "#ff0000", color: "white", width: "100%" } }}
        />
      </div>
    </div>
  );

  const ListItem = ({ title, subtitle, onDelete, onEdit }: any) => (
    <div className="flex justify-between items-center p-4 rounded-xl bg-black border border-gray-800 animate-in fade-in mb-2">
      <div className="overflow-hidden mr-4">
        <h3 className="font-bold text-white truncate text-sm md:text-base">{title}</h3>
        {subtitle && <p className="text-xs text-gray-500 mt-1 truncate">{subtitle}</p>}
      </div>
      <div className="flex gap-2">
        {onEdit && (
          <button onClick={onEdit} className="px-4 py-2 bg-blue-900/30 text-blue-500 rounded-lg text-xs font-bold border border-blue-900 hover:bg-blue-900 hover:text-white transition">EDIT</button>
        )}
        <button onClick={onDelete} className="px-4 py-2 bg-red-900/30 text-red-500 rounded-lg text-xs font-bold border border-red-900 hover:bg-red-900 hover:text-white transition">DEL</button>
      </div>
    </div>
  );

  // =========================================================================
  // 6. MAIN RENDER
  // =========================================================================

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-4">
        <div className="bg-gray-900 w-full max-w-sm p-8 rounded-2xl border border-gray-800 shadow-2xl">
          <h1 className="text-2xl font-black text-center mb-6 text-white uppercase">{siteConfig.name} <span className="text-red-600">Admin</span></h1>
          <input type="password" placeholder="Enter Password" className={inputStyle} onChange={(e) => setPassword(e.target.value)} />
          <button onClick={handleLogin} className="w-full bg-red-600 text-white font-bold py-4 rounded-lg mt-4 text-lg">UNLOCK SYSTEM</button>
        </div>
      </div>
    );
  }

  const cancelEdit = () => {
    setEditingId(null);
    // Reset all forms just in case
    setVideoForm({ title: '', artist: '', youtubeUrl: '' });
    setNewTrackName(''); setNewTrackUrl('');
    setEventForm({ title: '', date: '', location: '', description: '', ticketLink: '', flyerUrl: '' });
    setBlogForm({ title: '', content: '', category: 'News', slug: '', coverImage: '' });
    setPodcastForm({ title: '', description: '', audioUrl: '', duration: '' });
    setTrendingForm({ artist: '', songTitle: '', link: '' });
    setProductForm({ name: '', description: '', price: 0, image: '', variants: [] });
  };

  return (
    <div className="min-h-screen bg-black pb-32">
      <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-gray-800 pt-4 pb-0">
        <div className="px-4 flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold">{siteConfig.name} <span className="text-red-600">Admin</span></h1>
          {siteConfig.features.liveStream && (
             <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${isLive ? 'bg-red-900/50 text-red-500 border border-red-500' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}>
               <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`}></span>
               {isLive ? 'ON AIR' : 'OFFLINE'}
             </div>
          )}
        </div>
        <div className="flex overflow-x-auto gap-2 px-4 pb-0 no-scrollbar">
          {activeTabs.map((tab) => (
            <button key={tab.id} onClick={() => { setActiveTab(tab.id); cancelEdit(); }} className={`whitespace-nowrap px-5 py-3 border-b-2 font-bold text-sm capitalize transition-all ${activeTab === tab.id ? 'border-red-600 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>{tab.label}</button>
          ))}
        </div>
      </div>

      <div className="p-4 max-w-2xl mx-auto mt-4 space-y-8">

        {/* 1. LIVE STUDIO */}
        {activeTab === 'live' && (
          <div className="bg-gray-900 p-6 rounded-2xl border border-red-900/50 shadow-lg animate-in fade-in">
            <h2 className="text-2xl font-black mb-6 text-white uppercase italic">Broadcast Control</h2>
            <div className="space-y-6">
               <input className={inputStyle} value={liveTitle} onChange={e => setLiveTitle(e.target.value)} placeholder="e.g. Late Night Mix" />
               <input className={inputStyle} value={liveUrl} onChange={e => setLiveUrl(e.target.value)} placeholder="https://youtube.com/..." />
               <div className="pt-2">
                 {!isLive ? (
                   <button onClick={() => toggleLiveStatus(true)} className="w-full py-6 bg-green-600 active:bg-green-700 text-white font-black text-2xl rounded-xl shadow-[0_0_20px_rgba(0,255,0,0.3)] transition transform active:scale-95">GO LIVE 📡</button>
                 ) : (
                   <div className="space-y-4">
                     <div className="bg-red-600 text-white font-bold py-3 px-4 text-center rounded-xl animate-pulse">● CURRENTLY BROADCASTING</div>
                     <button onClick={() => toggleLiveStatus(false)} className="w-full py-4 bg-gray-800 text-white font-bold text-lg rounded-xl border-2 border-gray-600 active:scale-95 transition">STOP BROADCAST ⏹</button>
                   </div>
                 )}
               </div>
            </div>
          </div>
        )}

        {/* 2. VIDEOS MANAGER */}
        {activeTab === 'videos' && (
          <div className="space-y-6 animate-in fade-in">
            <div className={`p-6 rounded-2xl border ${editingId ? 'bg-blue-900/10 border-blue-600' : 'bg-gray-900 border-gray-800'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Video' : 'Add Music Video'}</h2>
                {editingId && <button onClick={cancelEdit} className="text-sm text-gray-400 underline hover:text-white">Cancel Edit</button>}
              </div>
              <input className={inputStyle} value={videoForm.title} onChange={e => setVideoForm({...videoForm, title: e.target.value})} placeholder="Video Title" />
              <input className={inputStyle} value={videoForm.artist} onChange={e => setVideoForm({...videoForm, artist: e.target.value})} placeholder="Artist" />
              <input className={inputStyle} value={videoForm.youtubeUrl} onChange={e => setVideoForm({...videoForm, youtubeUrl: e.target.value})} placeholder="YouTube URL" />
              <button onClick={saveVideo} className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600' : 'bg-red-600'}`}>{editingId ? 'UPDATE VIDEO' : 'ADD VIDEO'}</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Gallery ({videosList.length})</h2>
              {videosList.map(v => <ListItem key={v._id} title={v.title} subtitle={v.artist} onDelete={() => remove('/api/videos', v._id)} onEdit={() => handleEditVideo(v)} />)}
            </div>
          </div>
        )}

        {/* 3. INBOX */}
        {activeTab === 'inbox' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Submissions ({submissionsList.length})</h2>
              <div className="space-y-4">
                {submissionsList.length === 0 && <p className="text-gray-500 text-center">No new submissions.</p>}
                {submissionsList.map(sub => (
                  <div key={sub._id} className="bg-black p-5 rounded-xl border border-gray-800">
                    <div className="flex justify-between items-start mb-2">
                      <div><h3 className="font-bold text-white text-lg">{sub.artistName} - {sub.songTitle}</h3><p className="text-sm text-gray-400">{sub.email}</p></div>
                      <button onClick={() => remove('/api/submissions', sub._id)} className="text-red-500 text-xs font-bold border border-red-500 px-3 py-1 rounded hover:bg-red-500 hover:text-white transition">DELETE</button>
                    </div>
                    <div className="bg-gray-800 p-3 rounded text-sm text-blue-400 break-all mb-2"><a href={sub.link} target="_blank" rel="noreferrer">🔗 {sub.link}</a></div>
                    {sub.description && <p className="text-sm text-gray-300 italic border-l-2 border-gray-600 pl-3">{sub.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. EVENTS */}
        {activeTab === 'events' && (
          <div className="space-y-6 animate-in fade-in">
            <div className={`p-6 rounded-2xl border ${editingId ? 'bg-blue-900/10 border-blue-600' : 'bg-gray-900 border-gray-800'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Event' : 'Add Event'}</h2>
                {editingId && <button onClick={cancelEdit} className="text-sm text-gray-400 underline hover:text-white">Cancel Edit</button>}
              </div>
              <input className={inputStyle} value={eventForm.title} onChange={e => setEventForm({...eventForm, title: e.target.value})} placeholder="Event Title" />
              <input type="date" className={inputStyle} value={eventForm.date} onChange={e => setEventForm({...eventForm, date: e.target.value})} />
              <input className={inputStyle} value={eventForm.location} onChange={e => setEventForm({...eventForm, location: e.target.value})} placeholder="Location" />
              <input className={inputStyle} value={eventForm.ticketLink} onChange={e => setEventForm({...eventForm, ticketLink: e.target.value})} placeholder="Ticket Link" />
              <label className={labelStyle}>Flyer Image</label>
              {eventForm.flyerUrl && <img src={eventForm.flyerUrl} className="w-20 h-20 mb-2 rounded border border-gray-700 object-cover" />}
              <MediaUploadBtn endpoint="imageUploader" onComplete={(url: any) => setEventForm({...eventForm, flyerUrl: url})} />
              <button onClick={saveEvent} className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600' : 'bg-red-600'}`}>{editingId ? 'UPDATE EVENT' : 'POST EVENT'}</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Upcoming ({eventsList.length})</h2>
              {eventsList.map(e => <ListItem key={e._id} title={e.title} subtitle={`${new Date(e.date).toLocaleDateString()} - ${e.location}`} onDelete={() => remove('/api/events', e._id)} onEdit={() => handleEditEvent(e)} />)}
            </div>
          </div>
        )}

        {/* 5. MUSIC */}
        {activeTab === 'music' && (
          <div className="space-y-6 animate-in fade-in">
            <div className={`p-6 rounded-2xl border ${editingId ? 'bg-blue-900/10 border-blue-600' : 'bg-gray-900 border-gray-800'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Track' : 'Upload Track'}</h2>
                {editingId && <button onClick={cancelEdit} className="text-sm text-gray-400 underline hover:text-white">Cancel Edit</button>}
              </div>
              <input className={inputStyle} value={newTrackName} onChange={e => setNewTrackName(e.target.value)} placeholder="Artist - Song Title" />
              <label className={labelStyle}>Audio File</label>
              {newTrackUrl && <p className="text-green-500 text-sm mb-2 break-all">{newTrackUrl}</p>}
              <MediaUploadBtn endpoint="audioUploader" onComplete={onSongUploadComplete} />
              <button onClick={saveMusic} className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600' : 'bg-white text-black'}`}>{editingId ? 'UPDATE TRACK' : 'ADD TRACK'}</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Playlist ({musicCatalog.length})</h2>
              {musicCatalog.map(m => <ListItem key={m._id} title={m.name} subtitle={new Date(m.uploadedAt).toLocaleDateString()} onDelete={() => remove('/api/music', m._id)} onEdit={() => handleEditMusic(m)} />)}
            </div>
          </div>
        )}

        {/* 6. BLOG MANAGER */}
        {activeTab === 'blog' && (
          <div className="space-y-6 animate-in fade-in">
            <div className={`p-6 rounded-2xl border ${editingId ? 'bg-blue-900/10 border-blue-600' : 'bg-gray-900 border-gray-800'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Post' : 'New Article'}</h2>
                {editingId && <button onClick={cancelEdit} className="text-sm text-gray-400 underline hover:text-white">Cancel Edit</button>}
              </div>
              
              <label className={labelStyle}>Title</label>
              <input className={inputStyle} value={blogForm.title} onChange={handleTitleChange} placeholder="Article Headline" />
              <label className={labelStyle}>Slug</label>
              <input className={inputStyle} value={blogForm.slug} onChange={e => setBlogForm({...blogForm, slug: e.target.value})} placeholder="e.g. top-5-rappers" />
              <label className={labelStyle}>Category</label>
              <select className={inputStyle} value={blogForm.category} onChange={e => setBlogForm({...blogForm, category: e.target.value})}>
                <option>News</option><option>Review</option><option>Editorial</option><option>Interview</option>
              </select>
              <label className={labelStyle}>Cover Image</label>
              {blogForm.coverImage && <img src={blogForm.coverImage} className="w-full h-40 object-cover rounded border border-gray-700 mb-4" />}
              <MediaUploadBtn endpoint="imageUploader" onComplete={(url: any) => setBlogForm({...blogForm, coverImage: url})} />
              <label className={labelStyle}>Content</label>
              <textarea className={`${inputStyle} h-60`} value={blogForm.content} onChange={e => setBlogForm({...blogForm, content: e.target.value})} placeholder="Write your article here..." />
              <button onClick={savePost} className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600' : 'bg-red-600'}`}>{editingId ? 'UPDATE POST' : 'PUBLISH POST'}</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Published ({postsList.length})</h2>
              {postsList.map(p => <ListItem key={p._id} title={p.title} subtitle={p.category} onDelete={() => remove('/api/posts', p._id)} onEdit={() => handleEditPost(p)} />)}
            </div>
          </div>
        )}

        {/* 7. PRODUCTS MANAGER */}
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
              {productForm.image && <img src={productForm.image} className="w-20 h-20 object-cover rounded border border-gray-700 mb-4" />}
              <MediaUploadBtn endpoint="imageUploader" onComplete={(url: any) => setProductForm({...productForm, image: url})} />

              <div className="bg-black/50 p-4 rounded-xl border border-gray-700 mb-6">
                <h3 className="text-sm font-bold text-white mb-3 uppercase">Variants</h3>
                <div className="grid grid-cols-2 gap-2">
                   <div><label className="text-xs text-gray-500">Name</label><input className="w-full bg-gray-800 text-white p-2 rounded text-sm border border-gray-600" placeholder="Black / S" value={tempVariant.name} onChange={e => setTempVariant({...tempVariant, name: e.target.value})} /></div>
                   <div><label className="text-xs text-gray-500">Price</label><input type="number" className="w-full bg-gray-800 text-white p-2 rounded text-sm border border-gray-600" placeholder="28.50" value={tempVariant.price || ''} onChange={e => setTempVariant({...tempVariant, price: Number(e.target.value)})} /></div>
                </div>
                <div className="mt-2"><label className="text-xs text-gray-500">Printful ID</label><input className="w-full bg-gray-800 text-white p-2 rounded text-sm border border-gray-600" placeholder="123456" value={tempVariant.printfulVariantId} onChange={e => setTempVariant({...tempVariant, printfulVariantId: e.target.value})} /></div>
                <button onClick={addVariant} className="mt-3 w-full bg-gray-700 text-white text-xs font-bold py-2 rounded">+ Add Variant</button>
                <div className="mt-4 space-y-1">
                  {productForm.variants.map((v, i) => (
                    <div key={i} className="flex justify-between text-xs text-gray-400 bg-gray-800 p-2 rounded items-center">
                      <span>{v.name} (${v.price / 100}) - {v.printfulVariantId}</span>
                      <button onClick={() => removeVariant(i)} className="text-red-500 font-bold px-2">✕</button>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={saveProduct} className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600' : 'bg-green-600'}`}>{editingId ? 'UPDATE PRODUCT' : 'SAVE PRODUCT'}</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Inventory ({productsList.length})</h2>
              {productsList.map(p => <ListItem key={p._id} title={p.name} subtitle={`$${(p.price/100).toFixed(2)}`} onDelete={() => remove('/api/products', p._id)} onEdit={() => handleEditProduct(p)} />)}
            </div>
          </div>
        )}

        {/* 8. PODCAST */}
        {activeTab === 'podcast' && (
          <div className="space-y-6 animate-in fade-in">
            <div className={`p-6 rounded-2xl border ${editingId ? 'bg-blue-900/10 border-blue-600' : 'bg-gray-900 border-gray-800'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Episode' : 'Upload Episode'}</h2>
                {editingId && <button onClick={cancelEdit} className="text-sm text-gray-400 underline hover:text-white">Cancel Edit</button>}
              </div>
              <input className={inputStyle} value={podcastForm.title} onChange={e => setPodcastForm({...podcastForm, title: e.target.value})} placeholder="Title" />
              <input className={inputStyle} value={podcastForm.description} onChange={e => setPodcastForm({...podcastForm, description: e.target.value})} placeholder="Description" />
              <label className={labelStyle}>Audio File</label>
              {podcastForm.audioUrl && <p className="text-blue-500 text-sm mb-2 break-all">{podcastForm.audioUrl}</p>}
              <MediaUploadBtn endpoint="audioUploader" onComplete={(url: any) => setPodcastForm({...podcastForm, audioUrl: url})} />
              <input className={inputStyle} value={podcastForm.duration} onChange={e => setPodcastForm({...podcastForm, duration: e.target.value})} placeholder="Duration (e.g. 45:00)" />
              <button onClick={savePodcast} className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600' : 'bg-blue-600'}`}>{editingId ? 'UPDATE EPISODE' : 'UPLOAD'}</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Episodes ({episodesList.length})</h2>
              {episodesList.map(e => <ListItem key={e._id} title={e.title} subtitle={e.duration} onDelete={() => remove('/api/episodes', e._id)} onEdit={() => handleEditPodcast(e)} />)}
            </div>
          </div>
        )}

        {/* 9. TRENDING */}
        {activeTab === 'trending' && (
          <div className="space-y-6 animate-in fade-in">
            <div className={`p-6 rounded-2xl border ${editingId ? 'bg-blue-900/10 border-blue-600' : 'bg-gray-900 border-gray-800'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Trending' : 'Feature Song'}</h2>
                {editingId && <button onClick={cancelEdit} className="text-sm text-gray-400 underline hover:text-white">Cancel Edit</button>}
              </div>
              <input className={inputStyle} value={trendingForm.artist} onChange={e => setTrendingForm({...trendingForm, artist: e.target.value})} placeholder="Artist" />
              <input className={inputStyle} value={trendingForm.songTitle} onChange={e => setTrendingForm({...trendingForm, songTitle: e.target.value})} placeholder="Title" />
              <input className={inputStyle} value={trendingForm.link} onChange={e => setTrendingForm({...trendingForm, link: e.target.value})} placeholder="Link" />
              <button onClick={saveTrending} className={`w-full font-bold py-4 rounded-xl text-lg text-white transition ${editingId ? 'bg-blue-600' : 'bg-purple-600'}`}>{editingId ? 'UPDATE' : 'FEATURE IT'}</button>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h2 className="text-xl font-bold mb-4 text-white">Featured ({trendingList.length})</h2>
              {trendingList.map(t => <ListItem key={t._id} title={t.songTitle} subtitle={t.artist} onDelete={() => remove('/api/trending', t._id)} onEdit={() => handleEditTrending(t)} />)}
            </div>
          </div>
        )}

        {/* 10. SUBS */}
        {activeTab === 'subs' && (
          <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-lg animate-in fade-in">
            <h2 className="text-2xl font-black mb-6 text-white uppercase">Email List ({subscribersList.length})</h2>
            <div className="space-y-2">
              {subscribersList.map((sub: any) => (
                <div key={sub._id} className="p-3 bg-black border border-gray-800 rounded flex justify-between"><span className="text-white">{sub.email}</span><span className="text-gray-500 text-xs">{new Date(sub.createdAt).toLocaleDateString()}</span></div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}