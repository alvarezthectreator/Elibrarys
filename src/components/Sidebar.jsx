import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Grid, File, Settings } from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <aside className="w-16 bg-white flex flex-col items-center py-6 space-y-6 border-r border-gray-100">
      <div
        className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center cursor-pointer"
        onClick={() => navigate('/dashboard')}
      >
        <BookOpen className="text-white" size={20}/>
      </div>

      <nav className="flex flex-col space-y-4">
        <button
          onClick={() => navigate('/dashboard')}
          className={`p-2.5 rounded-lg transition ${
            isActive('/dashboard') ? 'bg-indigo-50 text-indigo-600' : 'text-gray-300 hover:text-indigo-600'
          }`}
        >
          <Grid size={20}/>
        </button>

        <button
          onClick={() => navigate('/files')}
          className={`p-2.5 rounded-lg transition ${
            isActive('/files') ? 'bg-indigo-50 text-indigo-600' : 'text-gray-300 hover:text-indigo-600'
          }`}
        >
          <File size={20}/>
        </button>

        <button
          onClick={() => navigate('/dashboard/settings')}
          className={`p-2.5 rounded-lg transition ${
            isActive('/dashboard/settings') ? 'bg-indigo-50 text-indigo-600' : 'text-gray-300 hover:text-indigo-600'
          }`}
        >
          <Settings size={20}/>
        </button>
      </nav>

      <div className="mt-auto w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center text-xs font-bold text-white">
        AJ
      </div>
    </aside>
  );
};

export default Sidebar;
