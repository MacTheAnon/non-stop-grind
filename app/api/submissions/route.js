import dbConnect from '@/lib/dbConnect';
import Submission from '@/models/Submission';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  const subs = await Submission.find({}).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, data: subs });
}

export async function POST(req) {
  await dbConnect();
  const body = await req.json();
  const sub = await Submission.create(body);
  return NextResponse.json({ success: true, data: sub });
}

export async function DELETE(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await Submission.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}