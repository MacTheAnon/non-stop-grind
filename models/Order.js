import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
  customerName: {
    type: String,
  },
  customerEmail: {
    type: String,
    required: true,
  },
  shippingDetails: {
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      postal_code: String,
      country: String,
    },
    name: String,
  },
  items: [
    {
      name: String,
      quantity: Number,
      price: Number, // Stored in cents
      printfulVariantId: Number, // Crucial for Printful fulfillment
    }
  ],
  totalAmount: {
    type: Number,
    required: true,
  },
  stripeSessionId: {
    type: String,
    unique: true,
    required: true,
  },
  paymentStatus: {
    type: String,
    default: 'paid',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);