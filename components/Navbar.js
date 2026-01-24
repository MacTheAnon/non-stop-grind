import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-nsg-black border-b border-nsg-gray p-4 sticky top-0 z-40">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* LOGO */}
        <Link href="/" className="text-2xl font-black tracking-tighter text-white no-underline uppercase">
          NON STOP <span className="text-nsg-red">GRIND</span>
        </Link>

        {/* NAVIGATION LINKS */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-xs md:text-sm font-bold uppercase tracking-widest text-gray-400">
          
          <Link href="/videos" className="hover:text-white hover:text-nsg-red transition">
            Videos
          </Link>
          
          <Link href="/events" className="hover:text-white hover:text-nsg-red transition">
            Events
          </Link>
          
          <Link href="/interviews" className="hover:text-white hover:text-nsg-red transition">
            Interviews
          </Link>

          <Link href="/podcast" className="hover:text-white hover:text-nsg-red transition">
            Podcast
          </Link>
          
          <Link href="/blog" className="hover:text-white hover:text-nsg-red transition">
            Blog
          </Link>
          
          <Link href="/shop" className="hover:text-white hover:text-nsg-red transition">
            Shop
          </Link>
          
          {/* Highlighted Submit Button */}
          <Link href="/submit" className="text-white bg-nsg-red px-4 py-1 rounded hover:bg-red-700 transition border border-nsg-red">
            Submit Music
          </Link>
        </div>
      </div>
    </nav>
  );
}