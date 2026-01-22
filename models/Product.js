import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true }, // Store in cents ($50.00 = 5000)
  image: String,
  printfulVariantId: { type: Number, required: true },
});

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);