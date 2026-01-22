import AudioPlayer from './AudioPlayer'; // You will build this component
import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <Navbar />
      <main className="pb-24"> 
        {/* pb-24 adds padding at bottom so player doesn't cover content */}
        {children}
      </main>
      
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800">
        <AudioPlayer /> 
      </div>
    </div>
  );
}