import { buffer } from 'micro';
import Stripe from 'stripe';
import axios from 'axios';
import dbConnect from '../../../lib/dbConnect';
import Order from '../../../models/Order'; // You'll create this model similar to Product

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const config = {
  api: {
    bodyParser: false, // Disallow body parsing, consume as stream
  },
};

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const buf = await buffer(req);
    const sig = req.headers['stripe-signature'];

    let event;

    try {
      event = stripe.webhooks.constructEvent(buf, sig, endpointSecret);
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      
      // 1. Save Order to MongoDB
      await dbConnect();
      // ... (Code to save order to your DB)

      // 2. TRIGGER PRINTFUL (The Dropshipping Magic)
      try {
        await axios.post('https://api.printful.com/orders', {
          recipient: {
            name: session.customer_details.name,
            address1: session.customer_details.address.line1,
            city: session.customer_details.address.city,
            country_code: session.customer_details.address.country,
            zip: session.customer_details.address.postal_code,
          },
          items: [
            {
              variant_id: session.metadata.printfulVariantId, // Passed from checkout
              quantity: 1, 
            }
          ]
        }, {
          headers: { Authorization: `Bearer ${process.env.PRINTFUL_API_KEY}` }
        });
        console.log("Order sent to Printful!");
      } catch (error) {
        console.error("Printful Error:", error);
      }
    }

    res.json({ received: true });
  }
}