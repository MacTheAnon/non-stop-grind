import dbConnect from '../../../lib/dbConnect';
import Product from '../../../models/Product';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();

  try {
    // Check if products already exist so we don't duplicate
    const existing = await Product.find({});
    if (existing.length > 0) {
      return NextResponse.json({ message: "Database already seeded!" });
    }

    // Create a dummy product
    const newProduct = await Product.create({
      name: "NSG Essential Hoodie",
      description: "Heavyweight cotton hoodie with embroidered logo.",
      price: 5500, // $55.00
      image: "https://placehold.co/400x400/1a1a1a/white?text=NSG+Hoodie", // Temporary image
      printfulVariantId: 4011, // Example ID
    });

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}