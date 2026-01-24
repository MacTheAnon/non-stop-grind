import dbConnect from '@/lib/dbConnect';
import Event from '@/models/Event';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  // Sort by Date (So upcoming shows are first)
  const events = await Event.find().sort({ date: 1 });
  return NextResponse.json(events);
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  const event = await Event.create(body);
  return NextResponse.json(event);
}

export async function DELETE(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await Event.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}