'use client';
import { useState } from 'react';
import axios from 'axios';

export default function InterviewRequest() {
  const [form, setForm] = useState({ artistName: '', email: '', pressKit: '', topic: '' });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setStatus('sending');
    // We can reuse the submissions API for now, or create a new 'inquiries' API
    // For simplicity, we'll mark it as a "submission" with a special note
    try {
      await axios.post('/api/submissions', {
        ...form,
        songTitle: 'INTERVIEW REQUEST', // Flag it in the system
        link: form.pressKit,
        description: `Topic: ${form.topic}`,
        paymentStatus: 'waived' // Interviews don't pay the $5 fee
      });
      setStatus('success');
    } catch (e) { setStatus('error'); }
  };

  return (
    <div className="max-w-xl mx-auto py-16 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black uppercase mb-4">Press & <span className="text-primary">Interviews</span></h1>
        <p className="text-gray-400">Book an interview or press run with Non Stop Grind.</p>
      </div>

      {status === 'success' ? (
        <div className="p-8 bg-green-900/30 border border-green-500 rounded-xl text-center">
          <h3 className="text-2xl font-bold text-white">Request Sent</h3>
          <p className="text-gray-300 mt-2">Our booking manager will reach out if it's a fit.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 bg-gray-900/50 p-8 rounded-2xl border border-gray-800">
          <div><label className="text-xs font-bold text-gray-500 uppercase">Artist / Manager Name</label><input required className="w-full bg-black border border-gray-700 p-3 rounded text-white" value={form.artistName} onChange={e => setForm({...form, artistName: e.target.value})} /></div>
          <div><label className="text-xs font-bold text-gray-500 uppercase">Email</label><input required type="email" className="w-full bg-black border border-gray-700 p-3 rounded text-white" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
          <div><label className="text-xs font-bold text-gray-500 uppercase">EPK / Press Kit Link</label><input required className="w-full bg-black border border-gray-700 p-3 rounded text-white" value={form.pressKit} onChange={e => setForm({...form, pressKit: e.target.value})} /></div>
          <div><label className="text-xs font-bold text-gray-500 uppercase">Proposed Topic / Angle</label><textarea className="w-full bg-black border border-gray-700 p-3 rounded text-white h-32" value={form.topic} onChange={e => setForm({...form, topic: e.target.value})} /></div>
          <button disabled={status === 'sending'} className="w-full bg-white text-black font-bold uppercase py-4 rounded-xl hover:bg-gray-200 transition">Send Request</button>
        </form>
      )}
    </div>
  );
}