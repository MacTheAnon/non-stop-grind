import mongoose from 'mongoose';

const VariantSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., "Black / Small"
  price: { type: Number, required: true }, // Store in cents ($28.50 = 2850)
  printfulVariantId: { type: String, required: true }, // Changed to String to be safe
});

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  image: String,
  // We keep a 'base price' for display, but the real price is in the variants
  price: { type: Number, required: true }, 
  variants: [VariantSchema], // <--- The new list of sizes/colors
});

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);