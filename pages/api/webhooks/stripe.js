import { buffer } from 'micro';
import Stripe from 'stripe';
import dbConnect from '../../../lib/dbConnect';
import Order from '../../../models/Order';
import Submission from '../../../models/Submission';
import { createPrintfulOrder } from '../../../lib/printful'; // Import the helper

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const buf = await buffer(req);
    const sig = req.headers['stripe-signature'];

    let event;

    try {
      event = stripe.webhooks.constructEvent(
        buf,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      await dbConnect();

      const type = session.metadata?.type;

      try {
        // --- CASE 1: MUSIC SUBMISSION ---
        if (type === 'submission') {
          const submissionId = session.metadata.submissionId;
          if (submissionId) {
            await Submission.findByIdAndUpdate(submissionId, {
              paymentStatus: 'paid',
              stripeSessionId: session.id,
            });
            console.log(`✅ Submission ${submissionId} paid.`);
          }
        } 
        
        // --- CASE 2: MERCH ORDER (Now with Printful Automation) ---
        else if (type === 'merch') {
          // 1. Get the items and expand product data to find the Variant ID
          const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
            expand: ['data.price.product'],
          });
          
          const orderItems = lineItems.data.map(item => ({
            name: item.description,
            quantity: item.quantity,
            price: item.amount_total,
            // Retrieve the Printful ID we saved in Step 3
            printfulVariantId: item.price.product.metadata.printfulVariantId 
          }));

          // 2. Save to YOUR Database (MongoDB)
          const newOrder = await Order.create({
            customerName: session.customer_details?.name,
            customerEmail: session.customer_details?.email,
            shippingDetails: session.shipping_details,
            items: orderItems,
            totalAmount: session.amount_total,
            stripeSessionId: session.id,
            paymentStatus: 'paid',
          });

          console.log(`✅ MongoDB Order Created: ${newOrder._id}`);

          // 3. SEND TO PRINTFUL (The Magic Step)
          if (session.shipping_details) {
            console.log("🚀 Sending to Printful...");
            const printfulResult = await createPrintfulOrder(session.shipping_details, orderItems);
            
            if (printfulResult) {
              console.log(`🎉 Printful Order Success: #${printfulResult.id}`);
            } else {
              console.error("⚠️ Printful creation failed (check logs)");
            }
          }
        }

      } catch (err) {
        console.error('Webhook Error:', err);
        return res.status(500).json({ error: 'Webhook processing failed' });
      }
    }

    res.status(200).json({ received: true });
  } else {
    res.setHeader('Allow', 'POST');
    res.status(405).end('Method Not Allowed');
  }
}