import React, { useState, useEffect } from 'react';
import { 
  Upload, Search, FileText, Trash2, CheckCircle2, 
  AlertCircle, BookOpen, Clock, Tag, RefreshCw, Grid, List, Bookmark, ShieldCheck
} from 'lucide-react';

export default function Manuals() {
  const [manuals, setManuals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // File Upload states
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('Toyota');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    fetchManuals();
  }, []);

  const fetchManuals = async () => {
    setLoading(true);
    try {
      const res = await fetch('/manuals', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setManuals(data);
      }
    } catch (e) {
      console.error("Failed to load manuals database:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setErrorMsg('');
    setSuccessMsg('');
    setUploadProgress(10);

    const timer = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 80) {
          clearInterval(timer);
          return 80;
        }
        return prev + 15;
      });
    }, 200);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    try {
      const res = await fetch('/manuals/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        setUploadProgress(100);
        setSuccessMsg(`Document indexed: ${file.name}`);
        setFile(null);
        fetchManuals();
      } else {
        throw new Error(data.detail || "Manual index failed.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error during manual compilation.');
    } finally {
      clearInterval(timer);
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Permanently wipe this manual index from vector RAG memory?")) return;
    try {
      const res = await fetch(`/manuals/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        setManuals(manuals.filter(m => m.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredManuals = manuals.filter(m => {
    const matchesSearch = m.filename.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || m.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 font-sans text-left">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Vector Library Repository
          </h1>
          <p className="text-xs text-slate-400 mt-1">Upload technical PDF manuals to index them into the active RAG semantic registry.</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-xl border transition-colors ${viewMode === 'grid' ? 'bg-slate-800 text-white border-white/10' : 'bg-slate-950 text-slate-500 border-white/5'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-xl border transition-colors ${viewMode === 'list' ? 'bg-slate-800 text-white border-white/10' : 'bg-slate-950 text-slate-500 border-white/5'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left pane: Upload Area */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Ingest Service Documentation</h3>
            
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
                  {successMsg}
                </div>
              )}

              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all flex flex-col justify-center items-center min-h-[160px] ${
                  dragActive 
                    ? 'border-brand-500 bg-brand-500/5 shadow-lg shadow-brand-500/5' 
                    : file 
                      ? 'border-brand-500/30 bg-slate-900/40' 
                      : 'border-white/10 bg-slate-950/40 hover:border-white/20'
                }`}
              >
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={uploading}
                />
                
                {file ? (
                  <div className="space-y-2">
                    <FileText className="w-8 h-8 text-brand-400 mx-auto" />
                    <p className="text-xs font-bold text-slate-200 truncate max-w-[200px]">{file.name}</p>
                    <span className="text-[10px] text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-8 h-8 text-slate-500 mx-auto animate-pulse" />
                    <p className="text-xs font-bold text-slate-300">Drag & Drop Manual PDF</p>
                    <span className="text-[10px] text-slate-500 block">Or browse file folders (Max 15MB)</span>
                  </div>
                )}
              </div>

              {/* Category input */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Assign Brand/Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 px-3 text-xs text-slate-300 focus:outline-none focus:border-brand-500"
                >
                  <option value="Toyota">Toyota</option>
                  <option value="Honda">Honda</option>
                  <option value="Suzuki">Suzuki</option>
                  <option value="Hyundai">Hyundai</option>
                  <option value="Engine">Engine Mechanical</option>
                  <option value="Electrical">Electrical Harness</option>
                </select>
              </div>

              {uploading && (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Compiling vectors...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-brand-500 h-full rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!file || uploading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-brand-500/10 transition-all disabled:opacity-30"
              >
                {uploading ? 'Vectorizing...' : 'Index Document'}
              </button>
            </form>
          </div>
        </div>

        {/* Right pane: Document Index list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-64">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><Search className="w-4 h-4" /></span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog index..."
                className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 px-10 text-xs text-slate-200 focus:outline-none"
              />
            </div>
            
            <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto">
              {['All', 'Toyota', 'Honda', 'Suzuki', 'Hyundai', 'Electrical'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    selectedCategory === cat 
                      ? 'bg-brand-600 text-white shadow shadow-brand-500/15' 
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* List/Grid View */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-40 bg-slate-900 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredManuals.map((m) => (
                <div key={m.id} className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-brand-500/20 transition-all flex flex-col justify-between text-left relative group">
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-2 rounded-lg bg-brand-500/10 text-brand-400">
                        <FileText className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-slate-950 border border-white/5 text-slate-400">
                        {m.category}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-white line-clamp-1">{m.filename}</h4>
                  </div>
                  <div className="flex justify-between items-center mt-5 pt-3 border-t border-white/5 text-[9px] font-mono text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(m.created_at).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1 text-brand-400 font-bold"><Bookmark className="w-3 h-3" /> citation ready</span>
                  </div>
                </div>
              ))}
              {filteredManuals.length === 0 && (
                <div className="col-span-2 glass-panel p-20 rounded-2xl border border-white/5 text-center text-xs text-slate-500">
                  <BookOpen className="w-8 h-8 text-slate-700 mx-auto mb-2 animate-bounce" />
                  <p className="font-bold text-slate-400">No Document Matches</p>
                  <span className="block text-[10px] text-slate-500 mt-1">Upload a PDF manual on the left panel to begin.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden divide-y divide-white/5">
              {filteredManuals.map((m) => (
                <div key={m.id} className="p-4 hover:bg-white/5 transition-colors flex items-center justify-between gap-4 text-left">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-brand-400 shrink-0" />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{m.filename}</h4>
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">{m.category} • indexed {new Date(m.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              ))}
              {filteredManuals.length === 0 && (
                <div className="p-20 text-center text-xs text-slate-500">
                  No manuals registered.
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
