import React, { useState, useEffect } from 'react';
import { ArrowLeft, Maximize2, Minimize2, CheckCircle, Clock } from 'lucide-react';

const Reader = ({ file, onBack, onMarkComplete }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [readTime, setReadTime] = useState(0);

  // Track time spent reading
  useEffect(() => {
    const timer = setInterval(() => {
      setReadTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    return mins > 0 ? `${mins}m ${seconds % 60}s` : `${seconds}s`;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  if (!file) return null;

  return (
    <div className="fixed inset-0 bg-[#F8F9FA] z-[100] flex flex-col animate-in fade-in duration-300">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack} 
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
            title="Close Reader"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="h-8 w-[1px] bg-gray-200 mx-2" />
          <div>
            <h2 className="font-bold text-gray-900 leading-none mb-1">{file.name}</h2>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Clock size={12} /> {formatTime(readTime)}
              </span>
              <span>•</span>
              <span className="font-medium text-indigo-600">{file.file_type?.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={toggleFullscreen}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
          
          <button 
            onClick={() => onMarkComplete(file.id)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-indigo-100 transition"
          >
            <CheckCircle size={18} />
            Complete
          </button>
        </div>
      </header>

      {/* Reader Body */}
      <main className="flex-1 flex overflow-hidden">
  {/* Main Content Area */}
  <div className="flex-1 overflow-y-auto bg-gray-500/10 p-4 md:p-8 flex justify-center">
    <div className="w-full max-w-5xl h-full bg-white shadow-2xl rounded-sm overflow-hidden relative">
      
      {/* PASTE THE NEW LOGIC HERE */}
      {file?.url ? (
        <iframe
          src={`${file.url}#toolbar=0&navpanes=0`}
          className="w-full h-full border-none"
          title="Document Viewer"
        />
      ) : (
        <div className="flex flex-col items-center justify-center h-full gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="text-gray-500 font-medium">Loading document...</p>
        </div>
      )}
      {/* END OF NEW LOGIC */}

    </div>
  </div>

        {/* Optional: Right Sidebar for Notes/Table of Contents */}
        <aside className="hidden lg:flex w-64 bg-white border-l border-gray-200 flex-col p-6">
          <h3 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Information</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-400 font-semibold mb-1 uppercase">Author</p>
              <p className="text-sm text-gray-700 font-medium">{file.shared_by || 'Library Admin'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold mb-1 uppercase">Added On</p>
              <p className="text-sm text-gray-700 font-medium">
                {new Date(file.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="pt-4 border-t border-gray-100">
               <p className="text-xs text-gray-500 italic">
                 "Reading is to the mind what exercise is to the body."
               </p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default Reader;