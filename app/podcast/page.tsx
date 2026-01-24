import dbConnect from '../../lib/dbConnect';
import Episode from '../../models/Episode';

async function getEpisodes() {
  await dbConnect();
  // Get all episodes, newest first
  const episodes = await Episode.find({}).sort({ createdAt: -1 });
  return JSON.parse(JSON.stringify(episodes));
}

export default async function PodcastPage() {
  const episodes = await getEpisodes();

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-4xl font-bold mb-8">Podcast <span className="text-primary">Episodes</span></h1>
      
      <div className="space-y-6">
        {episodes.length === 0 ? (
          <p className="text-gray-500">No episodes uploaded yet.</p>
        ) : (
          episodes.map((ep: any) => (
            <div key={ep._id} className="bg-secondary p-6 rounded-lg border border-gray-800">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">{ep.title}</h2>
                  <p className="text-gray-400 text-sm mt-1">{ep.description}</p>
                </div>
                <span className="text-xs font-bold bg-black border border-gray-700 px-2 py-1 rounded text-gray-300">
                  {ep.duration || '00:00'}
                </span>
              </div>
              
              {/* AUDIO PLAYER */}
              <audio controls className="w-full mt-4">
                <source src={ep.audioUrl} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          ))
        )}
      </div>
    </div>
  );
}