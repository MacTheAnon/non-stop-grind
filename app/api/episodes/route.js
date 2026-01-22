import dbConnect from '../../../lib/dbConnect';
import Episode from '../../../models/Episode';
import { NextResponse } from 'next/server';

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const episode = await Episode.create(body);
    return NextResponse.json({ success: true, data: episode });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function GET() {
  await dbConnect();
  const episodes = await Episode.find({}).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, data: episodes });
}