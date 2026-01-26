'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { loadStripe } from '@stripe/stripe-js';
import { siteConfig } from '@/lib/site-config';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selections, setSelections] = useState({}); // Stores selected variant for each product

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setProducts(data.data);
      });
  }, []);

  // --- HANDLE VARIANT SELECTION ---
  const handleSelectionChange = (productId, variant) => {
    setSelections(prev => ({
      ...prev,
      [productId]: variant
    }));
  };

  const addToCart = (product) => {
    // 1. Get Selected Variant (or default to first one)
    const selectedVariant = selections[product._id] || product.variants[0];

    if (!selectedVariant) {
      alert("This product has no valid options available.");
      return;
    }

    const cartItem = {
      id: `${product._id}-${selectedVariant.printfulVariantId}`, // Unique Cart ID
      productId: product._id,
      name: `${product.name} (${selectedVariant.name})`, // e.g., "Tee (Black / L)"
      price: selectedVariant.price, // Use the variant price (e.g., $35 for 3XL)
      printfulVariantId: selectedVariant.printfulVariantId,
      image: product.image,
      quantity: 1,
    };

    setCart((prev) => [...prev, cartItem]);
    setIsCartOpen(true);
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const checkout = async () => {
    const stripe = await stripePromise;
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cart }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price, 0);

  // Brand Name Split
  const nameParts = siteConfig.name.split(' ');
  const lastName = nameParts.pop();
  const firstName = nameParts.join(' ');

  return (
    <div className="min-h-screen bg-black pb-24">
      
      {/* HEADER */}
      <div className="pt-12 pb-8 px-4 text-center">
        <h1 className="text-5xl font-black uppercase text-white mb-2 tracking-tighter">
          {firstName} <span className="text-primary">{lastName}</span> <span className="text-white">SHOP</span>
        </h1>
        <p className="text-gray-400">Official Merchandise & Exclusive Drops</p>
      </div>

      {/* PRODUCTS GRID */}
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {products.map((product) => {
          // Default to first variant if nothing selected yet
          const currentSelection = selections[product._id] || product.variants[0];
          
          return (
            <div key={product._id} className="bg-[#0f0f0f] border border-gray-800 rounded-2xl overflow-hidden hover:border-primary transition group">
              <div className="aspect-square relative w-full bg-gray-900">
                {product.image ? (
                  <Image src={product.image} alt={product.name} fill className="object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-700 font-bold">NO IMAGE</div>
                )}
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-2xl font-black text-white uppercase leading-none">{product.name}</h2>
                  <span className="text-xl font-bold text-primary">
                    ${(currentSelection?.price / 100).toFixed(2)}
                  </span>
                </div>
                
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{product.description}</p>
                
                {/* VARIANT SELECTOR */}
                {product.variants && product.variants.length > 0 && (
                  <div className="mb-4">
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Select Option</label>
                    <select 
                      className="w-full bg-black border border-gray-700 text-white p-2 rounded text-sm outline-none focus:border-primary"
                      onChange={(e) => {
                        const variant = product.variants.find(v => v.printfulVariantId === e.target.value);
                        handleSelectionChange(product._id, variant);
                      }}
                    >
                      {product.variants.map((v) => (
                        <option key={v.printfulVariantId} value={v.printfulVariantId}>
                          {v.name} - ${(v.price / 100).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button 
                  onClick={() => addToCart(product)}
                  className="w-full bg-white text-black font-black py-4 rounded-xl uppercase hover:bg-gray-200 transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CART MODAL */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0a0a0a] border-l border-gray-800 h-full p-6 flex flex-col shadow-2xl animate-in slide-in-from-right">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-white uppercase">Your Cart ({cart.length})</h2>
              <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="flex-grow overflow-y-auto space-y-4">
              {cart.length === 0 && <p className="text-gray-500 text-center mt-10">Cart is empty.</p>}
              {cart.map((item, i) => (
                <div key={i} className="flex gap-4 bg-[#111] p-3 rounded-lg border border-gray-800">
                  <div className="w-16 h-16 bg-gray-800 rounded overflow-hidden relative">
                    {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-bold text-white text-sm">{item.name}</h3>
                    <p className="text-primary text-sm font-bold">${(item.price / 100).toFixed(2)}</p>
                  </div>
                  <button onClick={() => removeFromCart(i)} className="text-gray-500 hover:text-red-500 text-xs font-bold">REMOVE</button>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-gray-800">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400">Total</span>
                <span className="text-2xl font-black text-white">${(cartTotal / 100).toFixed(2)}</span>
              </div>
              <button onClick={checkout} className="w-full bg-primary text-white font-black py-4 rounded-xl uppercase hover:brightness-110 transition">
                Secure Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}