import dbConnect from '@/lib/dbConnect';
import Video from '@/models/Video';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  const videos = await Video.find({}).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, data: videos });
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const video = await Video.create(body);
    return NextResponse.json({ success: true, data: video });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await Video.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}