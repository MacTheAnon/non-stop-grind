// app/api/settings/route.js
import dbConnect from '@/lib/dbConnect';
import Settings from '@/models/Settings';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  // Find the settings or create them if they don't exist yet
  let settings = await Settings.findById('site_settings');
  
  if (!settings) {
    settings = await Settings.create({ _id: 'site_settings' });
  }

  return NextResponse.json(settings);
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  
  // Update the settings
  const settings = await Settings.findByIdAndUpdate(
    'site_settings', 
    { youtubeAudioUrl: body.youtubeAudioUrl }, 
    { new: true, upsert: true }
  );

  return NextResponse.json(settings);
}