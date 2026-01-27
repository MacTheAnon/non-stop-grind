import dbConnect from '../../../lib/dbConnect';
import Subscriber from '../../../models/Subscriber';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(req) {
  await dbConnect();
  
  try {
    const { email } = await req.json();
    
    // 1. Initialize Resend INSIDE the function
    const resend = new Resend(process.env.RESEND_API_KEY);

    // 2. Save to Database
    await Subscriber.create({ email });

    // 3. Send Styled HTML Email
    await resend.emails.send({
      from: 'Non Stop Grind <info@nsgthelabel.com>',
      to: email,
      subject: 'Welcome to the Family 🚀',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { background-color: #000000; margin: 0; padding: 0; font-family: Helvetica, Arial, sans-serif; }
              .container { max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 10px; overflow: hidden; }
              .header { padding: 40px 0 20px 0; background-color: #0a0a0a; border-bottom: 1px solid #222; text-align: center; }
              .content { padding: 40px 30px; text-align: center; color: #ffffff; }
              .footer { padding: 30px; background-color: #000000; border-top: 1px solid #222; text-align: center; color: #444; font-size: 12px; }
              .btn { background-color: #ff0000; color: #ffffff; padding: 15px 30px; font-size: 16px; font-weight: bold; text-decoration: none; border-radius: 5px; text-transform: uppercase; display: inline-block; margin-top: 20px; }
              .discount-box { background-color: #000000; border: 2px dashed #333; padding: 20px; border-radius: 8px; display: inline-block; margin-bottom: 30px; }
            </style>
          </head>
          <body>
            <div style="background-color: #000000; width: 100%; padding: 40px 0;">
              <div class="container">
                
                <div class="header">
                  <img 
                    src="https://nsgthelabel.com/logo.png" 
                    alt="Non Stop Grind" 
                    width="100" 
                    style="display: block; width: 100px; height: auto; margin: 0 auto; filter: drop-shadow(0 0 15px #ff0000);" 
                  />
                </div>

                <div class="content">
                  <h1 style="color: #ff0000; font-size: 28px; font-weight: 900; text-transform: uppercase; margin: 0 0 20px 0;">
                    Welcome to the Family
                  </h1>
                  
                  <p style="color: #cccccc; font-size: 16px; line-height: 24px; margin: 0 0 30px 0;">
                    You are now locked in. Expect exclusive drops, behind-the-scenes content, and new music releases before anyone else.
                  </p>

                  <div class="discount-box">
                    <p style="color: #666; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0 0 5px 0;">Your Welcome Gift</p>
                    <span style="color: #ffffff; font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #ff0000;">GRIND10</span>
                    <p style="color: #666; font-size: 12px; margin: 5px 0 0 0;">Use at checkout for 10% Off</p>
                  </div>

                  <div>
                    <a href="https://nsgthelabel.com/shop" class="btn">Shop The Collection</a>
                  </div>
                </div>

                <div class="footer">
                  <p>© 2026 Non Stop Grind LLC. All rights reserved.</p>
                </div>

              </div>
            </div>
          </body>
        </html>
      `
    });

    return NextResponse.json({ success: true, message: "Welcome to the movement." });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ error: "You already subbed, fam." }, { status: 400 });
    }
    console.error("Subscribe Error:", error);
    return NextResponse.json({ error: "Try again later." }, { status: 500 });
  }
}