import { buffer } from 'micro';
import Stripe from 'stripe';
import dbConnect from '../../../lib/dbConnect';
import Order from '../../../models/Order';
import Submission from '../../../models/Submission'; // Ensure this exists

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const config = {
  api: {
    bodyParser: false, // Stripe requires the raw body to verify the signature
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
      console.error(`⚠️  Webhook signature verification failed.`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      await dbConnect();

      // Check the metadata to see what kind of payment this was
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
            console.log(`✅ Submission ${submissionId} marked as paid.`);
          }
        } 
        
        // --- CASE 2: MERCH ORDER ---
        else if (type === 'merch') {
          // Retrieve line items to get product details
          const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
          
          const orderItems = lineItems.data.map(item => ({
            name: item.description,
            quantity: item.quantity,
            price: item.amount_total,
            // We can't get custom metadata from line items easily here without expanding,
            // so for now we store basic info. If you need Variant IDs, you pass them in session metadata.
          }));

          await Order.create({
            customerName: session.customer_details?.name,
            customerEmail: session.customer_details?.email,
            shippingDetails: session.shipping_details,
            items: orderItems,
            totalAmount: session.amount_total,
            stripeSessionId: session.id,
            paymentStatus: 'paid',
          });
          console.log(`✅ Order created for ${session.customer_details?.email}`);
        }

      } catch (err) {
        console.error('Error handling webhook DB update:', err);
        return res.status(500).json({ error: 'Database update failed' });
      }
    }

    res.status(200).json({ received: true });
  } else {
    res.setHeader('Allow', 'POST');
    res.status(405).end('Method Not Allowed');
  }
}