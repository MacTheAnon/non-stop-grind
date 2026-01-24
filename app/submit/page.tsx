'use client';
import { useState } from 'react';
import axios from 'axios';

export default function SubmitMusic() {
  const [form, setForm] = useState({ artistName: '', email: '', songTitle: '', link: '', description: '' });
  const [loading, setLoading] = useState(false);

  const handlePayAndSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Call our checkout API
      const { data } = await axios.post('/api/checkout', form);
      // Redirect to Stripe
      window.location.href = data.url; 
    } catch (e) {
      alert("Error starting payment. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-16 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black uppercase mb-4">Priority <span className="text-nsg-red">Submission</span></h1>
        <p className="text-gray-400">
          Guaranteed review by our editorial team. <br/>
          <span className="text-white font-bold text-lg">$5.00 Processing Fee</span>
        </p>
      </div>

      <form onSubmit={handlePayAndSubmit} className="space-y-6 bg-gray-900/50 p-8 rounded-2xl border border-gray-800">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Artist Name</label>
          <input required className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-nsg-red outline-none" value={form.artistName} onChange={e => setForm({...form, artistName: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Email Address</label>
          <input required type="email" className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-nsg-red outline-none" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Song Title</label>
          <input required className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-nsg-red outline-none" value={form.songTitle} onChange={e => setForm({...form, songTitle: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Link (Spotify, YouTube)</label>
          <input required className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-nsg-red outline-none" value={form.link} onChange={e => setForm({...form, link: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Pitch / Description</label>
          <textarea className="w-full bg-black border border-gray-700 p-3 rounded text-white h-32 focus:border-nsg-red outline-none" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
        </div>
        
        <button disabled={loading} className="w-full bg-green-600 hover:bg-green-500 text-white font-black uppercase py-4 rounded-xl transition flex justify-center items-center gap-2">
          {loading ? 'Processing...' : 'Proceed to Payment 🔒'}
        </button>
        <p className="text-xs text-center text-gray-500 mt-4">Secure payment via Stripe. No refund on rejected submissions.</p>
      </form>
    </div>
  );
}