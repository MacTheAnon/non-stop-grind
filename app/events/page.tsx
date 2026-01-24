'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface Event {
  _id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  ticketLink?: string;
  flyerUrl?: string;
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/events')
      .then((res) => {
        // Filter out old events (Optional: remove this filter if you want to keep history)
        const upcoming = res.data.filter((e: any) => new Date(e.date) >= new Date(new Date().setHours(0,0,0,0)));
        setEvents(upcoming);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-12">
      {/* HEADER */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
          Upcoming <span className="text-primary">Shows</span>
        </h1>
        <p className="text-gray-400">Local Events, Pop-ups, and Concerts.</p>
      </div>

      {loading && <div className="text-center text-gray-500 animate-pulse">Loading dates...</div>}

      {!loading && events.length === 0 && (
        <div className="text-center p-12 border border-gray-800 rounded-2xl bg-gray-900/50">
          <h3 className="text-xl font-bold text-white">No upcoming events.</h3>
          <p className="text-gray-500 mt-2">Check back soon for new announcements.</p>
        </div>
      )}

      {/* EVENT LIST */}
      <div className="grid gap-4">
        {events.map((event) => {
          const dateObj = new Date(event.date);
          const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
          const day = dateObj.getDate();
          
          return (
            <div key={event._id} className="group bg-black border border-gray-800 hover:border-primary p-4 md:p-6 rounded-xl transition-all duration-300 flex flex-col md:flex-row gap-6 items-start md:items-center">
              
              {/* DATE BADGE */}
              <div className="flex-shrink-0 bg-secondary border border-gray-700 rounded-lg p-3 w-16 text-center group-hover:bg-primary group-hover:border-primary transition-colors">
                <div className="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-white">{month}</div>
                <div className="text-2xl font-black text-white">{day}</div>
              </div>

              {/* INFO */}
              <div className="flex-grow">
                <h3 className="text-xl font-bold text-white mb-1">{event.title}</h3>
                <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">📍 {event.location}</span>
                  {event.description && <span className="hidden md:inline text-gray-600">|</span>}
                  {event.description && <span>{event.description}</span>}
                </div>
              </div>

              {/* ACTION BUTTON */}
              {event.ticketLink ? (
                <a 
                  href={event.ticketLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full md:w-auto px-6 py-3 bg-white text-black font-black uppercase text-sm tracking-widest rounded hover:bg-gray-200 text-center transition"
                >
                  Get Tickets
                </a>
              ) : (
                <span className="w-full md:w-auto px-6 py-3 border border-gray-700 text-gray-500 font-bold uppercase text-sm tracking-widest rounded text-center cursor-not-allowed">
                  Sold Out
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}