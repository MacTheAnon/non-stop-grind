'use client';
import { useState } from 'react';

export default function SearchBar({ onSearch }) {
  return (
    <div className="relative mb-8">
      <input 
        type="text" 
        placeholder="Search reviews, products, or beef..." 
        className="w-full bg-secondary border border-gray-700 p-4 rounded-full pl-12 text-white focus:border-primary focus:outline-none transition"
        onChange={(e) => onSearch(e.target.value)}
      />
      <span className="absolute left-4 top-4 text-gray-500">🔍</span>
    </div>
  );
}