import dbConnect from '@/lib/dbConnect';
import LiveStatus from '@/models/LiveStatus';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  // Get the single "Live Status" document
  let status = await LiveStatus.findOne();
  if (!status) {
    status = await LiveStatus.create({ isLive: false });
  }
  return NextResponse.json(status);
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  
  // Update or Create the status
  const status = await LiveStatus.findOneAndUpdate(
    {}, // find the first document
    { 
      isLive: body.isLive, 
      videoUrl: body.videoUrl,
      title: body.title,
      updatedAt: new Date()
    },
    { upsert: true, new: true }
  );

  return NextResponse.json(status);
}