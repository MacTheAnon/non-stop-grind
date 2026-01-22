import dbConnect from '../../../lib/dbConnect';
import Comment from '../../../models/Comment';
import { NextResponse } from 'next/server';

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const comment = await Comment.create(body);
    return NextResponse.json({ success: true, data: comment });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// We need a way to get comments for a specific post
export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get('postId');

  if (!postId) return NextResponse.json({ error: "Post ID required" }, { status: 400 });

  const comments = await Comment.find({ postId }).sort({ createdAt: -1 });
  return NextResponse.json({ success: true, data: comments });
}