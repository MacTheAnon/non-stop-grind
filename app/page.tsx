export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <h1 className="text-6xl font-black tracking-tighter mb-4 text-center">
        DAILY <span className="text-nsg-red">HIP HOP</span>
      </h1>
      <p className="text-xl text-gray-400 mb-8 max-w-2xl text-center">
        The official hub for Non Stop Grind. Podcasts, Editorials, and Merch.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl">
        {/* Card 1 */}
        <div className="bg-nsg-gray p-8 rounded-lg hover:border-nsg-red border border-transparent transition cursor-pointer">
          <h2 className="text-2xl font-bold mb-2">🔥 Latest Drops</h2>
          <p className="text-gray-400">Reviews on the newest albums this week.</p>
        </div>
        
        {/* Card 2 */}
        <div className="bg-nsg-gray p-8 rounded-lg hover:border-nsg-red border border-transparent transition cursor-pointer">
          <h2 className="text-2xl font-bold mb-2">🎙️ Podcast</h2>
          <p className="text-gray-400">Listen to the latest episode of Non Stop Grind.</p>
        </div>
      </div>
    </div>
    
  );
}