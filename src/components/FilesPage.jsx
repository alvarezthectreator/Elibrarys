import React, { useState, useEffect } from 'react';
import { Upload, Share2, Download, File, Wifi, BookOpen, FolderPlus, Layers, Folder, Grid, Settings } from 'lucide-react';
import { supabase } from '../supabaseClient';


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

export default function FileShareApp() {
  const [categories, setCategories] = useState([]);
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [selectedCat, setSelectedCat] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('share');
  const [newFolderName, setNewFolderName] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [currentPage, setCurrentPage] = useState('files');
  const [bookMetadata, setBookMetadata] = useState({
    title: '',
    author: '',
    isbn: '',
    publication_year: '',
    course_code: '',
    level: '',
    book_type: 'textbook',
    edition: '',
    description: '',
    keywords: []
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (selectedCat) {
      loadFolders(selectedCat.id);
    }
  }, [selectedCat]);

  useEffect(() => {
    if (selectedFolder) {
      loadFiles(selectedFolder.id);
    }
  }, [selectedFolder]);

  const loadCategories = async () => {
    const { data, error } = await supabase.from('library_stats').select('*');
    if (error) {
      console.error('Error loading categories:', error);
      return;
    }
    if (data && data.length > 0) {
      setCategories(data);
      setSelectedCat(data[0]);
    }
  };

  const loadFolders = async (catId) => {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('category_id', catId)
      .order('name');
    
    if (error) {
      console.error('Error loading folders:', error);
      return;
    }
    
    if (data && data.length > 0) {
      setFolders(data);
      setSelectedFolder(data[0]);
    } else {
      setFolders([]);
      setSelectedFolder(null);
    }
  };

  const loadFiles = async (folderId) => {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('folder_id', folderId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error loading files:', error);
      return;
    }
    
    setFiles(data || []);
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim() || !selectedCat) return;
    
    try {
      const { data, error } = await supabase
        .from('folders')
        .insert([{ 
          name: newFolderName, 
          category_id: selectedCat.id
        }])
        .select();

      if (error) {
        alert('Failed to create folder: ' + error.message);
        return;
      }

      if (data && data.length > 0) {
        setFolders([...folders, data[0]]);
        setSelectedFolder(data[0]);
        setNewFolderName('');
        setShowFolderModal(false);
        alert('Folder created successfully!');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      alert('Failed to create folder');
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim() || !newCategoryType.trim()) return;
    
    try {
      const colorGradients = [
        'from-blue-400 to-blue-600',
        'from-purple-400 to-purple-600',
        'from-green-400 to-green-600',
        'from-pink-400 to-pink-600',
        'from-orange-400 to-orange-600'
      ];
      const randomGradient = colorGradients[Math.floor(Math.random() * colorGradients.length)];

      const { data, error } = await supabase
        .from('library_stats')
        .insert([{ 
          name: newCategoryName,
          category_type: newCategoryType,
          color_gradient: randomGradient
        }])
        .select();

      if (error) {
        alert('Failed to create category: ' + error.message);
        return;
      }

      if (data && data.length > 0) {
        setCategories([...categories, data[0]]);
        setSelectedCat(data[0]);
        setNewCategoryName('');
        setNewCategoryType('');
        setShowCategoryModal(false);
        alert('Category created successfully!');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      alert('Failed to create category');
    }
  };

  const handleUpload = async () => {
    // Validation - Only title, description, and book_type are required
    if (!selectedFolder || selectedFiles.length === 0) {
      alert('Please select a folder and files to upload');
      return;
    }
    if (!bookMetadata.title || !bookMetadata.description || !bookMetadata.book_type) {
      alert('Please fill in required fields: Title, Description, and Book Type');
      return;
    }
    
    setUploading(true);
    
    try {
      for (const file of selectedFiles) {
        // Step 1: Upload file to Supabase Storage
        const filePath = `${selectedCat.name}/${Date.now()}_${file.name}`;
        const { error: storageError } = await supabase.storage
          .from('library-files')
          .upload(filePath, file);
        
        if (storageError) {
          console.error('Storage error:', storageError);
          alert(`Failed to upload ${file.name}: ${storageError.message}`);
          continue;
        }
        
        // Step 2: Get the public URL
        const { data: urlData } = supabase.storage
          .from('library-files')
          .getPublicUrl(filePath);
        
        // Step 3: Create files record
        const { data: fileRecord, error: fileError } = await supabase
          .from('files')
          .insert([{
            name: file.name,
            size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
            file_type: file.name.split('.').pop(),
            shared_by: 'Admin User',
            folder_id: selectedFolder.id,
            storage_url: filePath
          }])
          .select()
          .single();
        
        if (fileError) {
          console.error('File record error:', fileError);
          alert(`Failed to create file record: ${fileError.message}`);
          continue;
        }
        
        // Step 4: Create books record with optional fields
        const { data: bookRecord, error: bookError } = await supabase
          .from('books')
          .insert([{
            file_id: fileRecord.id,
            title: bookMetadata.title,
            author: bookMetadata.author || null,
            isbn: bookMetadata.isbn || null,
            publication_year: bookMetadata.publication_year ? parseInt(bookMetadata.publication_year) : null,
            department: selectedCat.name,
            course_code: bookMetadata.course_code || null,
            level: bookMetadata.level || null,
            book_type: bookMetadata.book_type,
            edition: bookMetadata.edition || null,
            description: bookMetadata.description,
            keywords: bookMetadata.keywords.length > 0 ? bookMetadata.keywords : null,
            cover_image_url: null,
            uploaded_by: null,
            approved_by: null,
            status: 'approved',
            view_count: 0,
            download_count: 0
          }])
          .select()
          .single();
        
        if (bookError) {
          console.error('Book record error:', bookError);
          alert(`Failed to create book record: ${bookError.message}`);
          continue;
        }
        
        console.log('✅ Successfully created book:', bookRecord);
      }
      
      // Clear form after successful upload
      setSelectedFiles([]);
      setBookMetadata({
        title: '',
        author: '',
        isbn: '',
        publication_year: '',
        course_code: '',
        level: '',
        book_type: 'textbook',
        edition: '',
        description: '',
        keywords: []
      });
      
      loadFiles(selectedFolder.id);
      alert('Books uploaded successfully!');
      
    } catch (e) {
      console.error('Upload error:', e);
      alert('Upload failed: ' + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex">
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />

      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-100 px-12 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Share2 className="text-white" size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Sharez</h1>
                <p className="text-base text-gray-500">P2P File sharing • Up to 10GB</p>
              </div>
            </div>
            <div className="flex items-center gap-12">
              <div className="flex items-center gap-3 bg-yellow-50 px-8 py-4 rounded-full">
                <Wifi className="text-yellow-600" size={22} />
                <span className="text-lg font-semibold text-yellow-700">Waiting</span>
                <span className="text-base text-yellow-600">0 devices</span>
              </div>
              <div className="text-right">
                <div className="text-base text-gray-500">Shared</div>
                <div className="text-3xl font-bold text-gray-900">{files.length}</div>
              </div>
              <div className="text-right">
                <div className="text-base text-gray-500">Size</div>
                <div className="text-3xl font-bold text-gray-900">
                  {files.reduce((acc, f) => acc + parseFloat(f.size), 0).toFixed(2)} MB
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="bg-white border-b border-gray-100">
          <div className="px-12">
            <div className="flex gap-12">
              {[
                { id: 'share', label: 'Share Files', icon: Upload },
                { id: 'received', label: 'Create New Category', icon: Layers },
                { id: 'devices', label: 'Create New Folder', icon: FolderPlus }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'devices') setShowFolderModal(true);
                    if (tab.id === 'received') setShowCategoryModal(true);
                  }}
                  className={`flex items-center gap-3 px-6 py-6 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <tab.icon size={24} />
                  <span className="font-medium text-lg">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-12 px-12 py-12 flex-1 overflow-y-auto">
          <div className="flex-[3] space-y-10">
            
            {/* Category & Folder Selection */}
            <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100">
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="text-base font-semibold text-gray-500 uppercase mb-4 block">Category</label>
                  <select
                    value={selectedCat?.id || ''}
                    onChange={(e) => {
                      const cat = categories.find(c => c.id === e.target.value);
                      setSelectedCat(cat);
                    }}
                    className="w-full px-6 py-5 bg-gray-50 rounded-2xl border-none font-medium text-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories - Create one first</option>
                    ) : (
                      categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="text-base font-semibold text-gray-500 uppercase mb-4 block">Folder</label>
                  <select
                    value={selectedFolder?.id || ''}
                    onChange={(e) => {
                      const folder = folders.find(f => f.id === e.target.value);
                      setSelectedFolder(folder);
                    }}
                    className="w-full px-6 py-5 bg-gray-50 rounded-2xl border-none font-medium text-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {folders.length === 0 ? (
                      <option value="">No folders - Create one first</option>
                    ) : (
                      folders.map(folder => (
                        <option key={folder.id} value={folder.id}>{folder.name}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* Book Metadata Form - Compact Version */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h3 className="font-bold text-xl text-gray-900 mb-5 flex items-center gap-3">
                <BookOpen size={24} />
                Book Information
              </h3>
              
              <div className="grid grid-cols-3 gap-4">
                {/* Required Fields */}
                <div className="col-span-3">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Book Title *
                  </label>
                  <input
                    type="text"
                    value={bookMetadata.title}
                    onChange={(e) => setBookMetadata({...bookMetadata, title: e.target.value})}
                    placeholder="e.g., Introduction to Programming"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                    required
                  />
                </div>

                <div className="col-span-3">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Description *
                  </label>
                  <textarea
                    value={bookMetadata.description}
                    onChange={(e) => setBookMetadata({...bookMetadata, description: e.target.value})}
                    placeholder="Brief description of the book content..."
                    rows="3"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Book Type *
                  </label>
                  <select
                    value={bookMetadata.book_type}
                    onChange={(e) => setBookMetadata({...bookMetadata, book_type: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                    required
                  >
                    <option value="textbook">Textbook</option>
                    <option value="lecture_notes">Lecture Notes</option>
                    <option value="research_paper">Research Paper</option>
                    <option value="journal">Journal</option>
                    <option value="assignment">Assignment</option>
                    <option value="reference">Reference Material</option>
                  </select>
                </div>

                {/* Optional Fields */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Author
                  </label>
                  <input
                    type="text"
                    value={bookMetadata.author}
                    onChange={(e) => setBookMetadata({...bookMetadata, author: e.target.value})}
                    placeholder="e.g., John Smith"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Course Code
                  </label>
                  <input
                    type="text"
                    value={bookMetadata.course_code}
                    onChange={(e) => setBookMetadata({...bookMetadata, course_code: e.target.value})}
                    placeholder="e.g., CSC201"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Level
                  </label>
                  <select
                    value={bookMetadata.level}
                    onChange={(e) => setBookMetadata({...bookMetadata, level: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                  >
                    <option value="">Select Level</option>
                    <option value="100">100 Level</option>
                    <option value="200">200 Level</option>
                    <option value="300">300 Level</option>
                    <option value="400">400 Level</option>
                    <option value="500">500 Level</option>
                    <option value="600">PhD Level</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    ISBN
                  </label>
                  <input
                    type="text"
                    value={bookMetadata.isbn}
                    onChange={(e) => setBookMetadata({...bookMetadata, isbn: e.target.value})}
                    placeholder="e.g., 978-3-16-148410-0"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Publication Year
                  </label>
                  <input
                    type="number"
                    value={bookMetadata.publication_year}
                    onChange={(e) => setBookMetadata({...bookMetadata, publication_year: e.target.value})}
                    placeholder="e.g., 2024"
                    min="1900"
                    max={new Date().getFullYear()}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Edition
                  </label>
                  <input
                    type="text"
                    value={bookMetadata.edition}
                    onChange={(e) => setBookMetadata({...bookMetadata, edition: e.target.value})}
                    placeholder="e.g., 3rd Edition"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                  />
                </div>

                <div className="col-span-3">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., programming, python, algorithms"
                    onChange={(e) => {
                      const keywords = e.target.value.split(',').map(k => k.trim()).filter(k => k);
                      setBookMetadata({...bookMetadata, keywords});
                    }}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-blue-500 outline-none text-base"
                  />
                </div>
              </div>
            </div>

            {/* Upload Zone */}
            <div className="bg-white rounded-3xl p-20 shadow-sm border-2 border-dashed border-gray-200 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                id="file-upload"
                multiple
                className="hidden"
                onChange={(e) => setSelectedFiles(Array.from(e.target.files))}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="w-32 h-32 mx-auto mb-8 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                  <Upload className="text-blue-600" size={56} />
                </div>
                <h3 className="text-4xl font-bold text-gray-900 mb-4">Upload Files</h3>
                <p className="text-xl text-gray-500 mb-3">Drag and drop files here, or click to browse</p>
                <p className="text-lg text-gray-400">Maximum file size: 10240MB</p>
                <p className="text-base text-gray-400 mt-2">Supported: All file types</p>
                
                <button className="mt-10 px-16 py-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xl rounded-full font-semibold hover:shadow-lg transition-shadow">
                  Select Files
                </button>
              </label>

              {selectedFiles.length > 0 && (
                <div className="mt-10 space-y-4">
                  {selectedFiles.map((file, i) => (
                    <div key={i} className="flex items-center gap-5 bg-blue-50 px-8 py-5 rounded-2xl">
                      <File className="text-blue-600" size={28} />
                      <span className="flex-1 text-left text-lg font-medium text-gray-700">{file.name}</span>
                      <span className="text-base text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                  ))}
                  <button
                    onClick={handleUpload}
                    disabled={uploading || !selectedFolder}
                    className="w-full mt-6 px-10 py-6 bg-blue-600 text-white text-xl rounded-2xl font-semibold hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
                  >
                    {uploading ? 'Uploading...' : `Upload ${selectedFiles.length} file(s)`}
                  </button>
                </div>
              )}
            </div>

            {/* Shared Files List */}
            <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100">
              <h3 className="font-bold text-2xl text-gray-900 mb-8 flex items-center gap-4">
                <File size={28} />
                {files.length === 0 ? 'No files shared yet' : `Shared Files (${files.length})`}
              </h3>
              {files.length === 0 ? (
                <p className="text-center text-gray-400 text-xl py-16">Upload files above to start sharing</p>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                  {files.map((file) => (
                    <div key={file.id} className="flex items-center gap-5 p-6 hover:bg-gray-50 rounded-2xl transition-colors">
                      <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center">
                        <File className="text-blue-600" size={28} />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-xl text-gray-900">{file.name}</div>
                        <div className="text-base text-gray-500">{file.size} • Shared by {file.shared_by}</div>
                      </div>
                      <button className="p-4 hover:bg-blue-50 rounded-xl transition-colors">
                        <Download className="text-blue-600" size={24} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-10 w-[500px]">
            <h2 className="text-3xl font-bold mb-6">Create New Folder</h2>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-gray-200 focus:border-blue-500 outline-none font-medium text-lg mb-6"
            />
            <div className="flex gap-4">
              <button
                onClick={() => setShowFolderModal(false)}
                className="flex-1 px-6 py-4 bg-gray-200 text-gray-700 rounded-2xl font-semibold hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFolder}
                className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-2xl font-semibold hover:bg-blue-700"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-10 w-[500px]">
            <h2 className="text-3xl font-bold mb-6">Create New Category</h2>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Category name"
              className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-gray-200 focus:border-blue-500 outline-none font-medium text-lg mb-4"
            />
            <input
              type="text"
              value={newCategoryType}
              onChange={(e) => setNewCategoryType(e.target.value)}
              placeholder="Category type"
              className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-gray-200 focus:border-blue-500 outline-none font-medium text-lg mb-6"
            />
            <div className="flex gap-4">
              <button
                onClick={() => setShowCategoryModal(false)}
                className="flex-1 px-6 py-4 bg-gray-200 text-gray-700 rounded-2xl font-semibold hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCategory}
                className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-2xl font-semibold hover:bg-blue-700"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}