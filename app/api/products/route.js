import dbConnect from '../../../lib/dbConnect';
import Product from '../../../models/Product';
import { NextResponse } from 'next/server';

// 1. GET Request (Fetch all)
export async function GET() {
  await dbConnect();
  try {
    const products = await Product.find({});
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

// 2. POST Request (Create New)
export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const product = await Product.create(body);
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// 3. PUT Request (Update/Edit Existing) -- NEW
export async function PUT(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const { _id, ...updateData } = body; // Separate ID from the rest of the data

    if (!_id) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    const product = await Product.findByIdAndUpdate(_id, updateData, { new: true });
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

// 4. DELETE Request (Remove)
export async function DELETE(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await Product.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}