import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

export default function Navbar() {
  const nameParts = siteConfig.name.split(' ');
  const lastName = nameParts.pop();
  const firstName = nameParts.join(' ');

  return (
    <nav className="bg-[var(--color-background)] border-b border-[var(--color-secondary)] p-4 sticky top-0 z-40">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* LOGO: Uses 'text-primary' to be Blue/Red/Green automatically */}
        <Link href="/" className="text-2xl font-black tracking-tighter text-white no-underline uppercase">
          {firstName} <span className="text-primary">{lastName}</span>
        </Link>

        <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-xs md:text-sm font-bold uppercase tracking-widest text-gray-400">
          {siteConfig.features.videos && <Link href="/videos" className="hover:text-white hover:text-primary transition">Videos</Link>}
          {siteConfig.features.events && <Link href="/events" className="hover:text-white hover:text-primary transition">Events</Link>}
          {siteConfig.features.interviews && <Link href="/interviews" className="hover:text-white hover:text-primary transition">Interviews</Link>}
          {siteConfig.features.podcast && <Link href="/podcast" className="hover:text-white hover:text-primary transition">Podcast</Link>}
          {siteConfig.features.blog && <Link href="/blog" className="hover:text-white hover:text-primary transition">Blog</Link>}
          {siteConfig.features.shop && <Link href="/shop" className="hover:text-white hover:text-primary transition">Shop</Link>}
          
          {siteConfig.features.submissions && (
            <Link href="/submit" className="text-white bg-primary px-4 py-1 rounded hover:opacity-80 transition">
              Submit
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}