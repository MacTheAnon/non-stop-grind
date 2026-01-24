import dbConnect from '../../../lib/dbConnect';
import Subscriber from '../../../models/Subscriber';
import { NextResponse } from 'next/server';

export async function POST(req) {
  await dbConnect();
  try {
    const { email } = await req.json();
    await Subscriber.create({ email });
    return NextResponse.json({ success: true, message: "Welcome to the movement." });
  } catch (error) {
    // Check for duplicate email error code (11000)
    if (error.code === 11000) {
      return NextResponse.json({ error: "You already subbed, fam." }, { status: 400 });
    }
    return NextResponse.json({ error: "Try again later." }, { status: 500 });
  }
}