'use client';

import { useState } from 'react';
import LiveAlert from './LiveAlert';
import FooterPlayer from './FooterPlayer';

export default function LiveWrapper() {
  const [isLive, setIsLive] = useState(false);

  return (
    <>
      {/* 1. The Live Alert checks the database. 
          If live, it tells us (setIsLive true) and shows the video. */}
      <LiveAlert onLiveActive={(live) => setIsLive(live)} />

      {/* 2. If we are NOT live, show the Music Player. 
          If we ARE live, remove it so the audio doesn't clash. */}
      {!isLive && <FooterPlayer />}
    </>
  );
}