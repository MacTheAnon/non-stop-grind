'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

export default function CommentSection({ postId }) {
  const [comments, setComments] = useState([]);
  const [form, setForm] = useState({ user: '', text: '' });

  // Fetch comments when the component loads
  useEffect(() => {
    if (postId) {
      axios.get(`/api/comments?postId=${postId}`).then(res => {
        setComments(res.data.data);
      });
    }
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.user || !form.text) return;

    // Save to DB
    const res = await axios.post('/api/comments', { ...form, postId });
    
    // Update UI instantly
    setComments([res.data.data, ...comments]);
    setForm({ user: '', text: '' }); // Reset form
  };

  return (
    <div className="mt-12 border-t border-gray-800 pt-8">
      <h3 className="text-2xl font-bold mb-6">Discussion ({comments.length})</h3>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mb-8 bg-secondary p-4 rounded">
        <input 
          className="w-full bg-black border border-gray-700 p-2 rounded mb-2 text-white" 
          placeholder="Your Name (aka)" 
          value={form.user}
          onChange={e => setForm({...form, user: e.target.value})}
        />
        <textarea 
          className="w-full bg-black border border-gray-700 p-2 rounded mb-2 text-white h-24" 
          placeholder="Talk your sh*t..."
          value={form.text}
          onChange={e => setForm({...form, text: e.target.value})}
        />
        <button type="submit" className="bg-primary px-6 py-2 font-bold rounded text-white uppercase text-sm">
          Post Comment
        </button>
      </form>

      {/* Comment List */}
      <div className="space-y-4">
        {comments.map((c) => (
          <div key={c._id} className="border-b border-gray-800 pb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-primary">{c.user}</span>
              <span className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-gray-300">{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}