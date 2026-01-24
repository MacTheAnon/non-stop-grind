import dbConnect from '@/lib/dbConnect';
import MusicTrack from '@/models/MusicTrack';
import { NextResponse } from 'next/server';

// GET: Fetch the entire music catalog
export async function GET() {
  await dbConnect();
  const tracks = await MusicTrack.find().sort({ uploadedAt: -1 });
  return NextResponse.json(tracks);
}

// POST: Add a new track to the catalog
export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  
  const newTrack = await MusicTrack.create({
    name: body.name,
    url: body.url
  });

  return NextResponse.json(newTrack);
}

// DELETE: Remove a track (Optional, but good to have)
export async function DELETE(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  
  if (id) {
    await MusicTrack.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: "Missing ID" }, { status: 400 });
}