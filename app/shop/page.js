'use client'; // Client side because we fetch data

import { useState, useEffect } from 'react';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';

// Make sure to add this key to your .env.local later
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

export default function Shop() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Fetch products when page loads
    axios.get('/api/products').then((res) => {
      setProducts(res.data.data);
    });
  }, []);

  const handleBuy = async (product) => {
    const stripe = await stripePromise;
    
    // Call our checkout API
    const response = await axios.post('/api/checkout', {
      items: [{ ...product, quantity: 1 }]
    });

    // Redirect to Stripe
    await stripe.redirectToCheckout({
      sessionId: response.data.id,
    });
  };

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">Official <span className="text-primary">Merch</span></h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {products.map((product) => (
          <div key={product._id} className="bg-secondary rounded-lg overflow-hidden border border-transparent hover:border-primary transition">
            {/* Image Placeholder */}
            <div className="h-64 bg-gray-800 flex items-center justify-center">
              {product.image ? (
                <img src={product.image} alt={product.name} className="object-cover h-full w-full" />
              ) : (
                <span className="text-gray-500">No Image</span>
              )}
            </div>
            
            <div className="p-6">
              <h2 className="text-xl font-bold mb-2">{product.name}</h2>
              <p className="text-gray-400 text-sm mb-4">{product.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold">${product.price / 100}</span>
                <button 
                  onClick={() => handleBuy(product)}
                  className="bg-white text-black px-4 py-2 font-bold hover:bg-primary hover:text-white transition"
                >
                  BUY NOW
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}