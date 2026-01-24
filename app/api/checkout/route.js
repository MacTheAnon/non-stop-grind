import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Submission from '@/models/Submission';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  try {
    const body = await req.json();
    
    // Use the domain from env, fallback if missing
    const domain = process.env.NEXT_PUBLIC_DOMAIN || process.env.NEXT_PUBLIC_URL;

    // ==========================================
    // SCENARIO 1: MERCH CHECKOUT (Shop)
    // ==========================================
    if (body.items && Array.isArray(body.items)) {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: body.items.map(item => ({
          price_data: {
            currency: 'usd',
            product_data: { name: item.name },
            unit_amount: item.price, 
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        success_url: `${domain}/success`,
        cancel_url: `${domain}/shop`,
        metadata: {
          type: 'merch',
          printfulVariantId: body.items[0].printfulVariantId 
        }
      });

      return NextResponse.json({ id: session.id, url: session.url });
    }

    // ==========================================
    // SCENARIO 2: MUSIC SUBMISSION (Paid)
    // ==========================================
    if (body.artistName && body.songTitle) {
      await dbConnect();

      // 1. Save submission to DB as "unpaid" first
      const submission = await Submission.create({
        ...body,
        paymentStatus: 'unpaid'
      });

      // 2. Create Stripe Session for $5.00 fee
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `Music Submission: ${body.songTitle}`,
                description: `Priority Review for ${body.artistName}`,
              },
              unit_amount: 500, // $5.00 USD
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${domain}/submit/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${domain}/submit`,
        metadata: {
          type: 'submission',
          submissionId: submission._id.toString(), // Link payment to the DB record
        },
      });

      return NextResponse.json({ id: session.id, url: session.url });
    }

    return NextResponse.json({ error: "Invalid request type" }, { status: 400 });

  } catch (err) {
    console.error("Checkout Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}