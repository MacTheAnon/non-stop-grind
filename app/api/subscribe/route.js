import dbConnect from '../../../lib/dbConnect';
import Subscriber from '../../../models/Subscriber';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(req) {
  await dbConnect();
  try {
    const { email } = await req.json();
    const resend = new Resend(process.env.RESEND_API_KEY);

    await Subscriber.create({ email });

    await resend.emails.send({
      from: 'Non Stop Grind <info@nsgthelabel.com>', // <--- FIX APPLIED
      to: email,
      subject: 'Welcome to the Family 🚀',
      html: `
        <!DOCTYPE html><html><body style="background-color:#000;padding:40px 0;">
          <div style="max-width:600px;margin:0 auto;background-color:#111;border:1px solid #333;border-radius:10px;text-align:center;overflow:hidden;">
            <div style="padding:40px 0 20px;background-color:#0a0a0a;border-bottom:1px solid #222;">
              <img src="https://nsgthelabel.com/logo.png" width="100" style="display:block;margin:0 auto;filter:drop-shadow(0 0 15px #ff0000);" />
            </div>
            <div style="padding:40px 30px;color:#fff;">
              <h1 style="color:#f00;text-transform:uppercase;">Welcome to the Family</h1>
              <p style="color:#ccc;">You are locked in.</p>
              <div style="background:#000;border:2px dashed #333;padding:20px;margin:20px 0;display:inline-block;">
                <span style="color:#f00;font-size:24px;font-weight:bold;letter-spacing:2px;">GRIND10</span>
              </div>
              <div><a href="https://nsgthelabel.com/shop" style="background:#f00;color:#fff;padding:15px 30px;text-decoration:none;font-weight:bold;border-radius:5px;">SHOP NOW</a></div>
            </div>
          </div>
        </body></html>`
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}