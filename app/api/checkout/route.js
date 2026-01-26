import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Submission from '@/models/Submission';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  try {
    const body = await req.json();
    const domain = process.env.NEXT_PUBLIC_DOMAIN || process.env.NEXT_PUBLIC_URL;

    // ==========================================
    // SCENARIO 1: MERCH CHECKOUT (Shop)
    // ==========================================
    if (body.items && Array.isArray(body.items)) {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        // HERE IS THE FIX: We attach metadata to the PRODUCT, not just the session
        line_items: body.items.map(item => ({
          price_data: {
            currency: 'usd',
            product_data: { 
              name: item.name,
              metadata: {
                printfulVariantId: item.printfulVariantId // This travels with the shirt
              }
            },
            unit_amount: item.price, 
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        shipping_address_collection: { allowed_countries: ['US', 'CA', 'GB'] }, // Force address collection
        success_url: `${domain}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${domain}/shop`,
        metadata: {
          type: 'merch' 
        }
      });

      return NextResponse.json({ id: session.id, url: session.url });
    }

    // ==========================================
    // SCENARIO 2: MUSIC SUBMISSION (Paid)
    // ==========================================
    if (body.artistName && body.songTitle) {
      await dbConnect();

      const submission = await Submission.create({
        ...body,
        paymentStatus: 'unpaid'
      });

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
              unit_amount: 500, // $5.00
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${domain}/submit/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${domain}/submit`,
        metadata: {
          type: 'submission',
          submissionId: submission._id.toString(),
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