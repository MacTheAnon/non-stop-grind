'use client';

import { useState } from 'react';
import axios from 'axios';
// 1. IMPORT UPLOADTHING
// ADD THIS:
import { UploadButton } from "../utils/uploadthing"; 

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  
  // Tab State
  const [activeTab, setActiveTab] = useState('blog'); 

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
    coverImage: '', 
    link: '' 
  });

  const handleLogin = () => {
    if (password === 'nsg2026') { 
      setIsAuthenticated(true);
    } else {
      alert('Wrong password');
    }
  };

  // --- HELPER: CUSTOM UPLOAD BUTTON ---
  // This handles the upload UI so we don't copy-paste the same big button 3 times
  const NSGUploadBtn = ({ endpoint, onUploadComplete }: { endpoint: any, onUploadComplete: (url: string) => void }) => (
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
      alert(`Error uploading episode: ${err.response?.data?.error || err.message}`);
    }
  };

  const submitTrending = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/trending', trendingForm);
      alert('Song Added to Trending!');
      setTrendingForm({ artist: '', songTitle: '', coverImage: '', link: '' });
    } catch (err: any) {
      console.error(err);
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
    <div className="max-w-4xl mx-auto pb-20">
      <h1 className="text-3xl font-bold mb-6">Admin <span className="text-nsg-red">Dashboard</span></h1>
      
      {/* TABS Navigation */}
      <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
        {['blog', 'product', 'podcast', 'trending'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded font-bold capitalize whitespace-nowrap ${activeTab === tab ? 'bg-white text-black' : 'bg-nsg-gray text-gray-400'}`}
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
          
          {/* UPLOAD BUTTON FOR PRODUCT IMAGE */}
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
          
          {/* UPLOAD BUTTON FOR AUDIO */}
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
          <h2 className="text-xl font-bold mb-4">Add Trending Song</h2>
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
          
          {/* UPLOAD BUTTON FOR COVER ART */}
          <NSGUploadBtn 
            endpoint="imageUploader" 
            onUploadComplete={(url) => setTrendingForm({...trendingForm, coverImage: url})} 
          />
          {trendingForm.coverImage && <p className="text-purple-500 text-sm">✅ Cover Art Uploaded!</p>}

          {/* STREAMING LINKS INPUT */}
          <input 
            className="w-full bg-black border border-gray-700 p-3 rounded text-white" 
            placeholder="Link (Spotify / Apple Music)" 
            value={trendingForm.link}
            onChange={e => setTrendingForm({...trendingForm, link: e.target.value})}
          />
          
          <button type="submit" className="bg-purple-600 px-6 py-2 font-bold rounded hover:bg-purple-500 transition w-full">
            FEATURE SONG
          </button>
        </form>
      )}

    </div>
  );
}