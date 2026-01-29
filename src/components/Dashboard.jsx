import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Search, Bell, Copy, 
  Share2, Trash2, File, Folder, MoreVertical, Grid, Settings, ChevronRight, ArrowLeft,
  Maximize2, Minimize2, CheckCircle, Clock
} from 'lucide-react';

// Supabase Setup
const SUPABASE_URL = 'https://qqmfruqtmjzkdzvlnubd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbWZydXF0bWp6a2R6dmxudWJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2MTE2NjgsImV4cCI6MjA4MzE4NzY2OH0.aEaPq-eyWQC9hiWWBHK0QHMMZtoGwP01eQM7ygj_lqo';

const supabaseRequest = async (table, options = {}) => {
  let url = `${SUPABASE_URL}/rest/v1/${table}`;
  
  const params = [];
  
  if (options.select) {
    params.push(`select=${options.select}`);
  }
  
  if (options.eq) {
    params.push(`${options.eq.column}=eq.${options.eq.value}`);
  }
  
  if (options.order) {
    params.push(`order=${options.order.column}.${options.order.ascending ? 'asc' : 'desc'}`);
  }
  
  if (options.limit !== false) {
    params.push('limit=1000');
  }
  
  if (params.length > 0) {
    url += '?' + params.join('&');
  }

  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  };

  const fetchOptions = { headers };
  
  // NEW: Add support for different HTTP methods
  if (options.method) {
    fetchOptions.method = options.method;
  }
  
  // NEW: Add support for request body (for POST/PATCH)
  if (options.body) {
    fetchOptions.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, fetchOptions);
    const data = await response.json();
    return { data, error: response.ok ? null : data }; // CHANGED: Better error handling
  } catch (error) {
    return { data: null, error };
  }
};

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);
  
  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
  
  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-[200] animate-in slide-in-from-top duration-300`}>
      <p className="font-medium">{message}</p>
    </div>
  );
};
// Confirmation Dialog
const ConfirmDialog = ({ title, message, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black/50 z-[150] flex items-center justify-center animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in duration-200">
        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button 
            onClick={onCancel}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};
const Reader = ({ file, onBack, onMarkComplete }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [readTime, setReadTime] = useState(0);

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

      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto bg-gray-500/10 p-4 md:p-8 flex justify-center">
          <div className="w-full max-w-5xl h-full bg-white shadow-2xl rounded-sm overflow-hidden relative">
            <iframe
              src={`${file.url || 'https://pdfobject.com/pdf/sample.pdf'}#toolbar=0&navpanes=0`}
              className="w-full h-full border-none"
              title="Document Viewer"
            />
          </div>
        </div>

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

const Sidebar = ({ currentPage, onNavigate }) => {
  return (
    <aside className="w-16 bg-white flex flex-col items-center py-6 space-y-6 border-r border-gray-100">
      <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center cursor-pointer" onClick={() => onNavigate('dashboard')}>
        <BookOpen className="text-white" size={20}/>
      </div>
      <nav className="flex flex-col space-y-4">
        <button onClick={() => onNavigate('dashboard')} className={`p-2.5 rounded-lg transition ${currentPage === 'dashboard' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-300 hover:text-indigo-600'}`}>
          <Grid size={20}/>
        </button>
        <button onClick={() => onNavigate('folders')} className={`p-2.5 rounded-lg transition ${currentPage === 'folders' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-300 hover:text-indigo-600'}`}>
          <Folder size={20}/>
        </button>
        <button onClick={() => onNavigate('files')} className={`p-2.5 rounded-lg transition ${currentPage === 'files' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-300 hover:text-indigo-600'}`}>
          <File size={20}/>
        </button>
        <button onClick={() => onNavigate('settings')} className={`p-2.5 rounded-lg transition ${currentPage === 'settings' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-300 hover:text-indigo-600'}`}>
          <Settings size={20}/>
        </button>
      </nav>
      <div className="mt-auto w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center text-xs font-bold text-white">AJ</div>
    </aside>
  );
};

const CategoryPage = ({ category, onBack, onFolderClick }) => {
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFolders();
  }, [category]);

  const fetchFolders = async () => {
    setLoading(true);
    try {
      const { data: foldersData } = await supabaseRequest('folders', { 
        select: '*',
        eq: { column: 'category_id', value: category.id }
      });
      
      if (foldersData) {
        const foldersWithCounts = await Promise.all(
          foldersData.map(async (folder) => {
            const { data: filesData } = await supabaseRequest('files', {
              select: 'id',
              eq: { column: 'folder_id', value: folder.id }
            });
            return {
              ...folder,
              file_count: filesData ? filesData.length : 0
            };
          })
        );
        setFolders(foldersWithCounts);
      }
    } catch (err) {
      console.error('Error fetching folders:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 px-8 py-6 overflow-y-auto">
      <header className="mb-6">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-4 transition">
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Dashboard</span>
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{category.name}</h1>
            <p className="text-sm text-gray-500 mt-1">{category.category_type} Category</p>
          </div>
          <div className="flex items-center gap-4">
            <Bell className="text-gray-400 cursor-pointer hover:text-indigo-600 transition" size={20}/>
            <Search className="text-gray-400 cursor-pointer hover:text-indigo-600 transition" size={20}/>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-500">Loading folders...</p>
        </div>
      ) : (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Folders</h2>
            <MoreVertical className="text-gray-400 cursor-pointer hover:text-indigo-600 transition" size={20}/>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-2">
            {folders.length > 0 ? folders.map((folder) => (
              <div key={folder.id} onClick={() => onFolderClick(folder)} className="flex flex-col items-center min-w-[100px] cursor-pointer group">
                <div className="w-20 h-20 bg-white rounded-2xl mb-2 flex items-center justify-center group-hover:bg-gray-50 transition shadow-sm">
                  <Folder className="text-gray-300 group-hover:text-indigo-600 transition" size={32}/>
                </div>
                <span className="text-sm font-medium text-gray-700 truncate max-w-[100px]">{folder.name}</span>
                <span className="text-xs text-gray-400">{folder.file_count || 0} Files</span>
              </div>
            )) : (
              <div className="text-gray-400 text-sm">No folders in this category yet</div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

const FolderPage = ({ folder, category, onBack, setReadingFile }) => {
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, [folder]);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const { data } = await supabaseRequest('files', { 
        select: '*',
        eq: { column: 'folder_id', value: folder.id },
        order: { column: 'created_at', ascending: false }
      });
      if (data && data.length > 0) {
        setFiles(data);
        setSelected(data[0]);
      } else {
        // ADD THIS ELSE BLOCK
        setFiles([]);
        setSelected(null);
      }
    } catch (err) {
      console.error('Error fetching files:', err);
    } finally {
      setLoading(false);
    }
  };
  const handleDeleteFile = async (fileId) => {
    try {
      const { error } = await supabaseRequest('files', {
        method: 'DELETE',
        eq: { column: 'id', value: fileId }
      });
      
      if (error) {
        setToast({ message: 'Failed to delete file', type: 'error' });
      } else {
        setToast({ message: 'File deleted successfully', type: 'success' });
        setSelected(null); // Clear selection
        fetchFiles(); // Refresh the list
      }
    } catch (err) {
      setToast({ message: 'Error deleting file', type: 'error' });
    }
    
    setConfirmDialog(null); // Close dialog
  };
  const getFileColor = (fileType) => {
    const type = fileType?.toLowerCase() || '';
    if (type.includes('pdf')) return 'bg-red-500';
    if (type.includes('image') || type.includes('png') || type.includes('jpg')) return 'bg-blue-500';
    if (type.includes('video') || type.includes('mp4')) return 'bg-blue-400';
    if (type.includes('doc')) return 'bg-blue-600';
    return 'bg-gray-500';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex-1 flex">
      <main className="flex-1 px-8 py-6 overflow-y-auto">
        <header className="mb-6">
          <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-4 transition">
            <ArrowLeft size={20} />
            <span className="font-medium">Back to {category.name}</span>
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{folder.name}</h1>
              <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                <span>{category.name}</span>
                <ChevronRight size={16} />
                <span className="text-indigo-600">{folder.name}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Bell className="text-gray-400 cursor-pointer" size={20}/>
              <Search className="text-gray-400 cursor-pointer" size={20}/>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-500">Loading files...</p>
          </div>
        ) : (
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Files in this folder</h2>
              <MoreVertical className="text-gray-400 cursor-pointer" size={20}/>
            </div>
            {files.length > 0 ? (
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b">
                    <th className="pb-3 font-medium">Name</th>
                    <th className="pb-3 font-medium">Date added</th>
                    <th className="pb-3 font-medium">Shared By</th>
                    <th className="pb-3 font-medium text-right">File size</th>
                  </tr>
                </thead>
                <tbody>
                  {files.map(file => (
                    <tr key={file.id} onClick={() => setSelected(file)} className={`hover:bg-gray-50 cursor-pointer transition border-b border-gray-50 last:border-0 ${selected?.id === file.id ? 'bg-indigo-50/30' : ''}`}>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${getFileColor(file.file_type)} rounded-lg flex items-center justify-center`}>
                            <File className="text-white" size={20}/>
                          </div>
                          <span className="font-medium text-gray-900 text-sm">{file.name}</span>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-gray-500">{formatDate(file.created_at)}</td>
                      <td className="py-4 text-sm text-indigo-600">{file.shared_by || 'Unknown'}</td>
                      <td className="py-4 text-sm text-gray-900 text-right font-medium">{file.size || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-20">
                <File size={48} className="mx-auto mb-4 text-gray-300"/>
                <p className="text-gray-400 font-medium">No files in this folder yet</p>
              </div>
            )}
          </section>
        )}
      </main>

      <aside className="w-80 bg-white p-6 overflow-y-auto border-l border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-6">File Details</h2>
        {selected ? (
          <div>
            <div className={`${getFileColor(selected.file_type)} rounded-2xl h-48 mb-6 flex items-center justify-center shadow-lg`}>
              <div className="text-center">
                <div className="w-20 h-24 bg-white/20 backdrop-blur-sm rounded-xl mx-auto mb-2 flex items-center justify-center">
                  <span className="text-white text-3xl">📄</span>
                </div>
                <span className="text-white font-bold text-lg">.{selected.file_type?.toUpperCase() || 'FILE'}</span>
              </div>
            </div>
            <div className="mb-6">
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-semibold text-gray-900">File name</h3>
                <span className="text-sm text-gray-500">{selected.size || 'N/A'}</span>
              </div>
              <p className="text-sm text-gray-500 mb-3">{selected.name}</p>
              <button 
                onClick={() => setReadingFile(selected)} 
                className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 transition"
              >
                Open in Reader
              </button>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{selected.description || 'No description available.'}</p>
            </div>
            <div className="mb-6 bg-gray-50 p-4 rounded-xl">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Shared By</p>
              <p className="text-sm font-bold text-gray-700">{selected.shared_by || 'Unknown'}</p>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Action</h3>
              <div className="flex justify-around">
                <button className="flex flex-col items-center gap-2 group">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-100 transition">
                    <Copy className="text-indigo-600" size={20}/>
                  </div>
                  <span className="text-xs text-gray-600">Duplicate</span>
                </button>
                <button className="flex flex-col items-center gap-2 group">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-100 transition">
                    <Share2 className="text-indigo-600" size={20}/>
                  </div>
                  <span className="text-xs text-gray-600">Share</span>
                </button>
                <button 
  onClick={() => setConfirmDialog({
    title: 'Delete File',
    message: `Are you sure you want to delete "${selected.name}"? This action cannot be undone.`,
    onConfirm: () => handleDeleteFile(selected.id)
  })}
  className="flex flex-col items-center gap-2 group"
>
<div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center group-hover:bg-red-100 transition">
    <Trash2 className="text-red-600" size={20}/>
  </div>
  <span className="text-xs text-gray-600 font-medium">Delete</span>
</button>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-400 mt-20">Select a file to view details</p>
        )}
      </aside>

      {/* ADD THESE BEFORE THE CLOSING </div> */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {confirmDialog && (
        <ConfirmDialog
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
        />
      )}
    </div>
  );
};
const DashboardMain = ({ onCategoryClick, onFolderClick, setReadingFile }) => {
  const [selected, setSelected] = useState(null);
  const [files, setFiles] = useState([]);
  const [stats, setStats] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: statsData } = await supabaseRequest('library_stats', { select: '*' });
      if (statsData?.length) {
        setStats(statsData);
      }

      const { data: filesData } = await supabaseRequest('files', { select: '*', order: { column: 'created_at', ascending: false }});
      if (filesData?.length) {
        setFiles(filesData);
        setSelected(filesData[0]);
      }

      const { data: foldersData } = await supabaseRequest('folders', { select: '*' });
      
      if (foldersData?.length) {
        const foldersWithCounts = await Promise.all(
          foldersData.map(async (folder) => {
            const { data: folderFiles } = await supabaseRequest('files', {
              select: 'id',
              eq: { column: 'folder_id', value: folder.id }
            });
            return {
              ...folder,
              file_count: folderFiles ? folderFiles.length : 0
            };
          })
        );
        setFolders(foldersWithCounts);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    try {
      const { error } = await supabaseRequest('files', {
        method: 'DELETE',
        eq: { column: 'id', value: fileId }
      });
      
      if (error) {
        setToast({ message: 'Failed to delete file', type: 'error' });
      } else {
        setToast({ message: 'File deleted successfully', type: 'success' });
        setSelected(null); // Clear selection
        fetchData(); // Refresh the list
      }
    } catch (err) {
      setToast({ message: 'Error deleting file', type: 'error' });
    }
    
    setConfirmDialog(null); // Close dialog
  };
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const gb = bytes / (1024 * 1024 * 1024);
    const mb = bytes / (1024 * 1024);
    return gb >= 1 ? `${gb.toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
  };

  const getFileColor = (fileType) => {
    const type = fileType?.toLowerCase() || '';
    if (type.includes('pdf')) return 'bg-red-500';
    if (type.includes('image')) return 'bg-blue-500';
    if (type.includes('video')) return 'bg-blue-400';
    return 'bg-gray-500';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.ceil(Math.abs(now - date) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex-1 flex">
      <main className="flex-1 px-8 py-6 overflow-y-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="pl-10 pr-4 py-2 w-64 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
              />
            </div>
            <Bell className="text-gray-400 cursor-pointer hover:text-indigo-600 transition" size={20}/>
          </div>
        </header>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-500">Loading...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {stats.length > 0 ? stats.map((service) => (
                <div 
                  key={service.id} 
                  onClick={() => onCategoryClick(service)} 
                  className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition cursor-pointer group"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-2xl">📦</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition">{service.name}</h3>
                        <span className="text-xs text-gray-400">{service.category_type}</span>
                      </div>
                      <p className="text-xs text-gray-400">Storage Usage</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span>{formatFileSize(service.used_storage)} / {formatFileSize(service.total_storage)}</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r ${service.color_gradient || 'from-indigo-500 to-purple-500'}`} 
                      style={{width: `${(service.used_storage/service.total_storage)*100}%`}} 
                    />
                  </div>
                </div>
              )) : (
                <div className="col-span-3 text-center py-8 text-gray-400">
                  No storage stats available
                </div>
              )}
            </div>

            <section className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Folders</h2>
                <MoreVertical className="text-gray-400 cursor-pointer hover:text-indigo-600 transition" size={20}/>
              </div>
              <div className="flex gap-6 overflow-x-auto pb-2">
                {folders.length > 0 ? folders.map((folder) => {
                  const folderCategory = stats.find(cat => cat.id === folder.category_id);
                  
                  return (
                    <div 
                      key={folder.id} 
                      onClick={() => folderCategory && onFolderClick(folder, folderCategory)}
                      className="flex flex-col items-center min-w-[100px] cursor-pointer group"
                    >
                      <div className="w-20 h-20 bg-white rounded-2xl mb-2 flex items-center justify-center group-hover:bg-gray-50 transition shadow-sm">
                        <Folder className="text-gray-300 group-hover:text-indigo-600 transition" size={32}/>
                      </div>
                      <span className="text-sm font-medium text-gray-700 truncate max-w-[100px]">{folder.name}</span>
                      <span className="text-xs text-gray-400">{folder.file_count || 0} Files</span>
                    </div>
                  );
                }) : (
                  <div className="text-gray-400 text-sm">No folders available</div>
                )}
              </div>
            </section>

            <section className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Recently Added</h2>
                <MoreVertical className="text-gray-400 cursor-pointer hover:text-indigo-600 transition" size={20}/>
              </div>
              {files.length > 0 ? (
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 border-b">
                      <th className="pb-3 font-medium">Name ↓</th>
                      <th className="pb-3 font-medium">Date added ↓</th>
                      <th className="pb-3 font-medium">Shared By ↓</th>
                      <th className="pb-3 font-medium text-right">File size ↓</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map(file => (
                      <tr
                        key={file.id}
                        onClick={() => setSelected(file)}
                        className={`hover:bg-gray-50 cursor-pointer transition border-b border-gray-50 last:border-0 ${
                          selected?.id === file.id ? 'bg-indigo-50/30' : ''
                        }`}
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 ${getFileColor(file.file_type)} rounded-lg flex items-center justify-center shadow-sm`}>
                              <File className="text-white" size={20}/>
                            </div>
                            <span className="font-medium text-gray-900 text-sm">{file.name}</span>
                          </div>
                        </td>
                        <td className="py-4 text-sm text-gray-500">{formatDate(file.created_at)}</td>
                        <td className="py-4 text-sm text-indigo-600 font-medium">{file.shared_by || 'Unknown'}</td>
                        <td className="py-4 text-sm text-gray-900 text-right font-medium">{file.size || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-8 text-gray-400">No files available</div>
              )}
            </section>
          </>
        )}
      </main>

      <aside className="w-80 bg-white p-6 overflow-y-auto border-l border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-6">File Details</h2>
        {selected ? (
          <div>
            <div className={`${getFileColor(selected.file_type)} rounded-2xl h-48 mb-6 flex items-center justify-center shadow-lg`}>
              <div className="text-center">
                <div className="w-20 h-24 bg-white/20 backdrop-blur-sm rounded-xl mx-auto mb-2 flex items-center justify-center">
                  <span className="text-white text-3xl">📄</span>
                </div>
                <span className="text-white font-bold text-lg">.{selected.file_type?.toUpperCase() || 'FILE'}</span>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-semibold text-gray-900">File name</h3>
                <span className="text-sm text-gray-500 font-medium">{selected.size || 'N/A'}</span>
              </div>
              <p className="text-sm text-gray-500 break-words mb-3">{selected.name}</p>
              <button 
                onClick={() => setReadingFile(selected)} 
                className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 transition"
              >
                Open in Reader
              </button>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {selected.description || 'No description available for this file.'}
              </p>
            </div>

            <div className="mb-6 bg-gray-50 p-4 rounded-xl">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Shared By</p>
              <p className="text-sm font-bold text-gray-700">{selected.shared_by || 'Unknown'}</p>
              <p className="text-xs text-gray-400 mt-2">Added {formatDate(selected.created_at)}</p>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Action</h3>
              <div className="flex justify-around">
                <button className="flex flex-col items-center gap-2 group">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-100 transition">
                    <Copy className="text-indigo-600" size={20}/>
                  </div>
                  <span className="text-xs text-gray-600 font-medium">Duplicate</span>
                </button>
                <button className="flex flex-col items-center gap-2 group">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-100 transition">
                    <Share2 className="text-indigo-600" size={20}/>
                  </div>
                  <span className="text-xs text-gray-600 font-medium">Share</span>
                </button>
                <button 
  onClick={() => setConfirmDialog({
    title: 'Delete File',
    message: `Are you sure you want to delete "${selected.name}"? This action cannot be undone.`,
    onConfirm: () => handleDeleteFile(selected.id)
  })}
  className="flex flex-col items-center gap-2 group"
>
  <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center group-hover:bg-red-100 transition">
    <Trash2 className="text-red-600" size={20}/>
  </div>
  <span className="text-xs text-gray-600 font-medium">Delete</span>
</button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 text-center">
              <div className="w-16 h-16 bg-white rounded-xl mx-auto mb-3 flex items-center justify-center shadow-sm">
                <div className="text-2xl">📦</div>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                <span className="font-semibold text-gray-900">Upgrade to PRO</span> to get more features
              </p>
              <button className="text-indigo-600 font-semibold text-sm hover:text-indigo-700 flex items-center gap-1 mx-auto transition">
                Learn more →
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center mt-20">
            <div className="bg-gray-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <File size={32} className="text-gray-300"/>
            </div>
            <p className="text-gray-400 font-medium">Select a file to view details</p>
          </div>
        )}
     </aside>

{/* Toast and ConfirmDialog */}
{toast && (
  <Toast 
    message={toast.message} 
    type={toast.type} 
    onClose={() => setToast(null)} 
  />
)}

{confirmDialog && (
  <ConfirmDialog
    title={confirmDialog.title}
    message={confirmDialog.message}
    onConfirm={confirmDialog.onConfirm}
    onCancel={() => setConfirmDialog(null)}
  />
)}
</div>
);
};
const Dashboard = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [readingFile, setReadingFile] = useState(null);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    if (page === 'dashboard') {
      setSelectedCategory(null);
      setSelectedFolder(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
      
      {currentPage === 'dashboard' && (
        <DashboardMain 
          onCategoryClick={(cat) => { setSelectedCategory(cat); setCurrentPage('category'); }}
          onFolderClick={(folder, cat) => { setSelectedFolder(folder); setSelectedCategory(cat); setCurrentPage('folder'); }}
          setReadingFile={setReadingFile}
        />
      )}
      
      {currentPage === 'category' && selectedCategory && (
        <CategoryPage 
          category={selectedCategory} 
          onBack={() => setCurrentPage('dashboard')} 
          onFolderClick={(folder) => { setSelectedFolder(folder); setCurrentPage('folder'); }} 
        />
      )}
  
      {currentPage === 'folder' && selectedFolder && selectedCategory && (
        <FolderPage 
          folder={selectedFolder} 
          category={selectedCategory} 
          onBack={() => setCurrentPage('category')} 
          setReadingFile={setReadingFile}
        />
      )}
  
      {readingFile && (
        <Reader 
          file={readingFile} 
          onBack={() => setReadingFile(null)} 
          onMarkComplete={(id) => {
            console.log("Marked complete:", id);
            setReadingFile(null);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;