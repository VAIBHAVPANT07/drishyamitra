import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { unlabeledFaces, labelFace, listPeople } from "../services/api";
import { Users, Tag, CheckCircle } from "lucide-react";

const API_URL = process.env.REACT_APP_API_URL || "/api";

export default function PeoplePage() {
  const [faces,   setFaces]   = useState([]);
  const [people,  setPeople]  = useState([]);
  const [names,   setNames]   = useState({});
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      const [fR, pR] = await Promise.all([unlabeledFaces(), listPeople()]);
      setFaces(fR.data);
      setPeople(pR.data);
    } catch { toast.error("Failed to load faces"); }
    finally { setLoading(false); }
  };

  useEffect(() => { refresh(); }, []);

  const handleLabel = async (faceId) => {
    const name = (names[faceId] || "").trim();
    if (!name) { toast.error("Enter a name"); return; }
    try {
      await labelFace(faceId, name);
      toast.success(`Labeled as "${name}"`);
      setFaces(f => f.filter(fc => fc.id !== faceId));
      setNames(n => { const copy = {...n}; delete copy[faceId]; return copy; });
      listPeople().then(r => setPeople(r.data)).catch(() => {});
    } catch { toast.error("Labeling failed"); }
  };

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-8">
        <div className="text-sm font-mono text-brand-500 tracking-widest uppercase mb-2">Recognition</div>
        <h1 className="font-display text-3xl font-bold">People</h1>
      </div>

      {/* Known people */}
      {people.length > 0 && (
        <div className="mb-10">
          <h2 className="text-sm font-mono text-white/40 tracking-widest uppercase mb-4">Known People ({people.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {people.map(p => (
              <div key={p.id} className="card p-4 text-center hover:border-white/15 transition-all">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-pink-500 flex items-center justify-center text-lg font-bold mx-auto mb-3">
                  {p.name[0].toUpperCase()}
                </div>
                <div className="text-sm font-medium truncate">{p.name}</div>
                <div className="text-xs text-white/30 font-mono mt-1">{p.photo_count} photos</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unlabeled faces */}
      <div>
        <h2 className="text-sm font-mono text-white/40 tracking-widest uppercase mb-4">
          Unlabeled Faces {faces.length > 0 && `(${faces.length})`}
        </h2>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => <div key={i} className="card p-4 animate-pulse h-40" />)}
          </div>
        ) : faces.length === 0 ? (
          <div className="card p-12 text-center text-white/30">
            <CheckCircle size={40} className="mx-auto mb-4 text-green-400 opacity-70" />
            <p className="text-lg">All faces are labeled!</p>
            <p className="text-sm mt-1">Upload more photos to detect new faces.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {faces.map(face => (
              <div key={face.id} className="card p-4">
                <div className="aspect-square bg-dark-700 rounded-lg mb-3 overflow-hidden flex items-center justify-center">
                  <img
                    src={`${API_URL}/photos/file/${face.photo_id}`}
                    alt="Detected face"
                    className="w-full h-full object-cover"
                    onError={e => { e.target.style.display = "none"; }}
                  />
                  <Tag size={24} className="text-white/20" />
                </div>
                <div className="flex gap-2">
                  <input
                    value={names[face.id] || ""}
                    onChange={e => setNames(n => ({ ...n, [face.id]: e.target.value }))}
                    onKeyDown={e => e.key === "Enter" && handleLabel(face.id)}
                    className="input text-xs py-1.5"
                    placeholder="Enter name…"
                    list={`people-list-${face.id}`}
                  />
                  <datalist id={`people-list-${face.id}`}>
                    {people.map(p => <option key={p.id} value={p.name} />)}
                  </datalist>
                  <button onClick={() => handleLabel(face.id)} className="btn-primary text-xs px-3 py-1.5 whitespace-nowrap">
                    Label
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
