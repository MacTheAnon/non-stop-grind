import dbConnect from '../../../lib/dbConnect';
import Trending from '../../../models/Trending';
import { NextResponse } from 'next/server';

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const trend = await Trending.create(body);
    return NextResponse.json({ success: true, data: trend });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function GET() {
  await dbConnect();
  const trending = await Trending.find({}).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, data: trending });
}