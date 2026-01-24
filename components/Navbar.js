import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

export default function Navbar() {
  // --- WHITE LABEL LOGIC ---
  // This splits "Non Stop Grind" into ["Non", "Stop", "Grind"]
  const nameParts = siteConfig.name.split(' ');
  // "Grind" (The last word)
  const lastName = nameParts.pop(); 
  // "Non Stop" (Everything else)
  const firstName = nameParts.join(' ');

  return (
    <nav className="bg-black border-b border-gray-800 p-4 sticky top-0 z-40">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* LOGO: "Non Stop" is White, "Grind" is Brand Color (Red) */}
        <Link href="/" className="text-2xl font-black tracking-tighter text-white no-underline uppercase">
          {firstName} <span className="text-red-600">{lastName}</span>
        </Link>

        {/* NAVIGATION LINKS */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-xs md:text-sm font-bold uppercase tracking-widest text-gray-400">
          
          {/* Only render links if the feature is enabled in site-config.ts */}
          {siteConfig.features.videos && <Link href="/videos" className="hover:text-white hover:text-red-600 transition">Videos</Link>}
          {siteConfig.features.events && <Link href="/events" className="hover:text-white hover:text-red-600 transition">Events</Link>}
          {siteConfig.features.blog && <Link href="/blog" className="hover:text-white hover:text-red-600 transition">Blog</Link>}
          {siteConfig.features.podcast && <Link href="/podcast" className="hover:text-white hover:text-red-600 transition">Podcast</Link>}
          {siteConfig.features.shop && <Link href="/shop" className="hover:text-white hover:text-red-600 transition">Shop</Link>}
          {siteConfig.features.interviews &&<Link href="/interviews" className="hover:text-white hover:text-primary transition">Interviews</Link>}
          {/* Submit Button */}
          {siteConfig.features.submissions && (
            <Link href="/submit" className="text-white bg-red-600 px-4 py-1 rounded hover:bg-red-700 transition border border-red-600">
              Submit
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}