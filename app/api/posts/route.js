import dbConnect from '../../../lib/dbConnect';
import Post from '../../../models/Post';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  try {
    // Get posts and sort by newest first (-1)
    const posts = await Post.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: posts });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

export async function POST(req) {
  // Simple way to add a post via API (for your testing)
  await dbConnect();
  try {
    const body = await req.json();
    const post = await Post.create(body);
    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
export async function DELETE(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await Post.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}import dbConnect from '../../../lib/dbConnect';
import Post from '../../../models/Post';
import { NextResponse } from 'next/server';

// 1. GET (Fetch All)
export async function GET() {
  await dbConnect();
  try {
    const posts = await Post.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: posts });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

// 2. POST (Create New)
export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const post = await Post.create(body);
    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// 3. PUT (Update Existing) -- NEW
export async function PUT(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const { _id, ...updateData } = body;

    if (!_id) {
      return NextResponse.json({ error: "Post ID is required" }, { status: 400 });
    }

    const post = await Post.findByIdAndUpdate(_id, updateData, { new: true });
    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// 4. DELETE (Remove)
export async function DELETE(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await Post.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}