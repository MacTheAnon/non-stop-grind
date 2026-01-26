import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import Post from '../../../../models/Post';
import mongoose from 'mongoose';

export async function GET(req, { params }) {
  const { slug } = params;
  
  await dbConnect();

  try {
    // 1. Try to find by Slug first (e.g. "top-5-artists")
    let post = await Post.findOne({ slug: slug });

    // 2. If not found, and it looks like an ID, try finding by ID (e.g. "65a...")
    if (!post && mongoose.Types.ObjectId.isValid(slug)) {
      post = await Post.findById(slug);
    }

    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    console.error("Fetch error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}