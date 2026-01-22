import dbConnect from '../../../../lib/dbConnect';
import Post from '../../../../models/Post';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  await dbConnect();
  
  const { slug } = params;

  try {
    // Find the post that matches the URL slug (e.g., "new-album-review")
    const post = await Post.findOne({ slug });

    if (!post) {
      return NextResponse.json({ success: false, message: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}