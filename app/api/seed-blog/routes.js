import dbConnect from '../../../lib/dbConnect';
import Post from '../../../models/Post';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  try {
    await Post.create({
      title: "Why Independent Labels are Winning in 2026",
      slug: "indie-labels-2026",
      content: "The music industry has shifted. Artists no longer need major backing...",
      category: "Editorial"
    });
    return NextResponse.json({ message: "Blog Post Created!" });
  } catch (err) {
    return NextResponse.json({ error: err.message });
  }
}