import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-nsg-black border-b border-nsg-gray p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold tracking-tighter text-white no-underline">
          NON STOP <span className="text-nsg-red">GRIND</span>
        </Link>
        <div className="space-x-6 text-gray-300">
          <Link href="/podcast" className="hover:text-white transition">Podcast</Link>
          <Link href="/blog" className="hover:text-white transition">Blog</Link>
          <Link href="/shop" className="hover:text-white transition">Merch</Link>
        </div>
      </div>
    </nav>
  );
}