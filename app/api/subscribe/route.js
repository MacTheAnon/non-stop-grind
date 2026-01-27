import dbConnect from '../../../lib/dbConnect';
import Subscriber from '../../../models/Subscriber';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req) {
  await dbConnect();
  
  try {
    const { email } = await req.json();
    
    // 1. Save to Database
    // We use .create() which will throw an error if email exists (due to unique index)
    await Subscriber.create({ email });

    // 2. Send Styled HTML Email
    await resend.emails.send({
      from: 'Non Stop Grind <info@nsgthelabel.com>',
      to: email,
      subject: 'Welcome to the Family 🚀',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              /* Client-specific styles */
              body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
              table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
              img { -ms-interpolation-mode: bicubic; }
              img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
              table { border-collapse: collapse !important; }
              body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #000000; }
            </style>
          </head>
          <body style="background-color: #000000; margin: 0; padding: 0;">
            
            <div style="background-color: #000000; width: 100%; padding: 40px 0;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 10px; overflow: hidden;">
                
                <tr>
                  <td align="center" style="padding: 40px 0 20px 0; background-color: #0a0a0a; border-bottom: 1px solid #222;">
                    <img src="https://nsgthelabel.com/logo.png" alt="Non Stop Grind" width="100" style="display: block; width: 100px; height: auto;" />
                  </td>
                </tr>

                <tr>
                  <td align="center" style="padding: 40px 30px; color: #ffffff; font-family: Helvetica, Arial, sans-serif;">
                    <h1 style="color: #ff0000; font-size: 28px; font-weight: 900; text-transform: uppercase; margin: 0 0 20px 0; letter-spacing: 1px;">
                      Welcome to the Family
                    </h1>
                    
                    <p style="color: #cccccc; font-size: 16px; line-height: 24px; margin: 0 0 30px 0;">
                      You are now locked in. Expect exclusive drops, behind-the-scenes content, and new music releases before anyone else.
                    </p>

                    <div style="background-color: #000000; border: 2px dashed #333333; padding: 20px; border-radius: 8px; display: inline-block; margin-bottom: 30px;">
                      <p style="color: #666666; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0 0 5px 0;">Your Welcome Gift</p>
                      <span style="color: #ffffff; font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #ff0000;">GRIND10</span>
                      <p style="color: #666666; font-size: 12px; margin: 5px 0 0 0;">Use at checkout for 10% Off</p>
                    </div>

                    <div>
                      <a href="https://nsgthelabel.com/shop" style="background-color: #ff0000; color: #ffffff; padding: 15px 30px; font-size: 16px; font-weight: bold; text-decoration: none; border-radius: 5px; text-transform: uppercase; display: inline-block;">
                        Shop The Collection
                      </a>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td align="center" style="padding: 30px; background-color: #000000; border-top: 1px solid #222;">
                    <p style="color: #444444; font-size: 12px; font-family: Helvetica, Arial, sans-serif; margin: 0;">
                      © 2026 Non Stop Grind LLC. All rights reserved.<br>
                      Kansas City, MO
                    </p>
                  </td>
                </tr>

              </table>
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