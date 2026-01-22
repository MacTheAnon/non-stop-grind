'use client';

import AudioPlayer from 'react-h5-audio-player';
import 'react-h5-audio-player/lib/styles.css';

export default function FooterPlayer() {
  return (
    <><div className="fixed bottom-0 w-full bg-nsg-black border-t border-nsg-gray z-50">
          <AudioPlayer
              autoPlay={false}
              src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
              style={{ background: '#0a0a0a', color: 'white' }}
              customAdditionalControls={[]} />
      </div><div className="w-full max-w-4xl mt-16 bg-gradient-to-r from-nsg-red to-black p-8 rounded-lg text-center">
              <h2 className="text-3xl font-black mb-2 uppercase">Don't Miss a Drop</h2>
              <p className="mb-6 text-white/80">Get exclusive merch codes and unreleased tracks.</p>

              <form
                  onSubmit={(e) => {
                      e.preventDefault();
                      const email = e.target.email.value;
                      fetch('/api/subscribe', {
                          method: 'POST',
                          body: JSON.stringify({ email })
                      }).then(() => alert('Subscribed!'));
                  } }
                  className="flex gap-2 justify-center"
              >
                  <input
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      className="p-3 rounded text-black font-bold w-64"
                      required />
                  <button type="submit" className="bg-black text-white px-6 font-bold rounded border border-white hover:bg-white hover:text-black transition">
                      JOIN
                  </button>
              </form>
          </div></>
  );
}