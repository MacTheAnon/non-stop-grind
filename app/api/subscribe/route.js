import dbConnect from '../../../lib/dbConnect';
import Subscriber from '../../../models/Subscriber';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function POST(req) {
  await dbConnect();
  try {
    const { email } = await req.json();
    
    // 1. Save to Database
    await Subscriber.create({ email });

    // 2. Send Welcome Email (If API Key exists)
    if (resend) {
      await resend.emails.send({
        from: 'Non Stop Grind <onboarding@resend.dev>', // Change this to your verified domain later
        to: email,
        subject: 'Welcome to the Family 🚀',
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #000;">
            <h1 style="color: #d00;">Welcome to Non Stop Grind</h1>
            <p>Thanks for joining the movement. You're now locked in for exclusive drops, music releases, and updates.</p>
            <br/>
            <p><strong>Use code GRIND10 for 10% off your first order!</strong></p>
            <br/>
            <a href="https://nsgthelabel.com/shop" style="background: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Shop Now</a>
          </div>
        `
      });
    }

    return NextResponse.json({ success: true, message: "Welcome to the movement." });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ error: "You already subbed, fam." }, { status: 400 });
    }
    console.error("Sub Error:", error);
    return NextResponse.json({ error: "Try again later." }, { status: 500 });
  }
}