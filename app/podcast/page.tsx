export default function Podcast() {
  // Hardcoded episodes for now (easier than setting up a database for RSS feeds immediately)
  const episodes = [
    { id: 1, title: "Ep. 01: The State of KC Hip Hop", duration: "45:00", date: "Jan 20, 2026" },
    { id: 2, title: "Ep. 02: Industry Plants vs. Real Grind", duration: "52:10", date: "Jan 27, 2026" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold">Non Stop <span className="text-nsg-red">Podcast</span></h1>
        <button className="bg-white text-black px-4 py-2 rounded font-bold hover:bg-gray-200 transition">
          RSS Feed
        </button>
      </div>

      <div className="space-y-4">
        {episodes.map((ep) => (
          <div key={ep.id} className="bg-nsg-gray p-6 rounded-lg flex items-center justify-between hover:bg-[#2a2a2a] transition border border-transparent hover:border-nsg-red/50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-nsg-red rounded-full flex items-center justify-center font-bold text-black">
                ▶
              </div>
              <div>
                <h3 className="font-bold text-lg">{ep.title}</h3>
                <p className="text-sm text-gray-400">{ep.date} • {ep.duration}</p>
              </div>
            </div>
            <button className="text-sm border border-gray-600 px-3 py-1 rounded hover:border-white transition">
              Play Episode
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}