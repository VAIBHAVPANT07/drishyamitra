import React, { useState, useEffect, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { Upload, Trash2, FolderOpen, Grid, List , Image } from "lucide-react";
import { listPhotos, uploadPhotos, deletePhoto, listFolders } from "../services/api";

const API_URL = process.env.REACT_APP_API_URL || "/api";

function PhotoCard({ photo, onDelete }) {
  return (
    <div className="group relative card overflow-hidden aspect-square">
      <img
        src={`${API_URL}/photos/file/${photo.filename}`}
        alt={photo.original_name}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        onError={e => { e.target.src = "https://via.placeholder.com/200x200/0e1420/6c63ff?text=📷"; }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <p className="text-xs text-white/80 truncate">{photo.original_name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] font-mono text-brand-400">{photo.folder}</span>
            {photo.faces?.length > 0 && (
              <span className="text-[10px] font-mono text-teal-400">{photo.faces.length} face{photo.faces.length !== 1 ? "s" : ""}</span>
            )}
          </div>
        </div>
        <button
          onClick={() => onDelete(photo.id)}
          className="absolute top-2 right-2 w-7 h-7 bg-red-500/80 hover:bg-red-500 rounded-md flex items-center justify-center transition-all"
        >
          <Trash2 size={12} className="text-white" />
        </button>
      </div>
      {photo.processed && (
        <div className="absolute top-2 left-2 w-2 h-2 bg-green-400 rounded-full" title="Face processing complete" />
      )}
    </div>
  );
}

export default function GalleryPage() {
  const [photos,   setPhotos]   = useState([]);
  const [folders,  setFolders]  = useState([]);
  const [folder,   setFolder]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [uploading,setUploading]= useState(false);
  const [progress, setProgress] = useState(0);
  const [page,     setPage]     = useState(1);
  const [total,    setTotal]    = useState(0);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await listPhotos({ folder, page, per_page: 24 });
      setPhotos(data.photos);
      setTotal(data.total);
    } catch { toast.error("Failed to load photos"); }
    finally { setLoading(false); }
  }, [folder, page]);

  useEffect(() => { fetchPhotos(); }, [fetchPhotos]);
  useEffect(() => {
    listFolders().then(r => setFolders(r.data)).catch(() => {});
  }, []);

  const onDrop = useCallback(async (accepted) => {
    if (!accepted.length) return;
    setUploading(true); setProgress(0);
    const fd = new FormData();
    accepted.forEach(f => fd.append("file", f));
    try {
      await uploadPhotos(fd, setProgress);
      toast.success(`${accepted.length} photo(s) uploaded!`);
      fetchPhotos();
    } catch { toast.error("Upload failed"); }
    finally { setUploading(false); setProgress(0); }
  }, [fetchPhotos]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { "image/*": [".jpg",".jpeg",".png",".gif",".webp"] }, multiple: true,
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this photo?")) return;
    try {
      await deletePhoto(id);
      setPhotos(ps => ps.filter(p => p.id !== id));
      toast.success("Photo deleted");
    } catch { toast.error("Delete failed"); }
  };

  return (
    <div className="animate-fade-in max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="text-sm font-mono text-brand-500 tracking-widest uppercase mb-2">Library</div>
          <h1 className="font-display text-3xl font-bold">Gallery</h1>
        </div>
        <span className="text-sm text-white/40 font-mono">{total} photos</span>
      </div>

      {/* Upload drop zone */}
      <div
        {...getRootProps()}
        className={`card p-8 mb-6 text-center cursor-pointer border-dashed transition-all
          ${isDragActive ? "border-brand-500 bg-brand-500/5" : "border-white/15 hover:border-brand-500/40 hover:bg-white/2"}
        `}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div>
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-white/60">Uploading... {progress}%</p>
            <div className="w-48 h-1 bg-white/10 rounded-full mt-3 mx-auto overflow-hidden">
              <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <>
            <Upload size={28} className="mx-auto mb-3 text-white/30" />
            <p className="text-white/50 text-sm">
              {isDragActive ? "Drop photos here…" : "Drag & drop photos, or click to select"}
            </p>
            <p className="text-white/25 text-xs mt-1">JPG, PNG, GIF, WebP — up to 50MB each</p>
          </>
        )}
      </div>

      {/* Folders filter */}
      {folders.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-6">
          <button
            onClick={() => { setFolder(null); setPage(1); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all
              ${!folder ? "bg-brand-500/15 text-brand-500 border border-brand-500/25" : "bg-white/5 text-white/40 border border-white/10 hover:text-white"}`}
          >
            <Grid size={11} /> All
          </button>
          {folders.map(f => (
            <button
              key={f.folder}
              onClick={() => { setFolder(f.folder); setPage(1); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all
                ${folder === f.folder ? "bg-brand-500/15 text-brand-500 border border-brand-500/25" : "bg-white/5 text-white/40 border border-white/10 hover:text-white"}`}
            >
              <FolderOpen size={11} /> {f.folder} ({f.count})
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array(12).fill(0).map((_, i) => (
            <div key={i} className="aspect-square bg-dark-700 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <Image size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">No photos yet</p>
          <p className="text-sm mt-1">Upload some photos to get started</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {photos.map(p => <PhotoCard key={p.id} photo={p} onDelete={handleDelete} />)}
          </div>
          {total > 24 && (
            <div className="flex justify-center gap-3 mt-8">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} className="btn-ghost text-sm px-4">← Prev</button>
              <span className="text-sm text-white/40 self-center">Page {page}</span>
              <button onClick={() => setPage(p => p+1)} disabled={photos.length < 24} className="btn-ghost text-sm px-4">Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
