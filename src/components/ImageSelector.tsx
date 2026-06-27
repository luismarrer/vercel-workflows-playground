import React from "react";
import { Image as ImageIcon, Trash2, Plus } from "lucide-react";

interface ImageSelectorProps {
  images: string[];
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (index: number) => void;
}

export default function ImageSelector({
  images,
  onUpload,
  onRemove
}: ImageSelectorProps) {
  return (
    <div className="relative group rounded-3xl bg-slate-900/30 border border-slate-800/50 p-6 backdrop-blur-md shadow-xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      
      <h2 className="text-md font-bold tracking-wide text-slate-200 flex items-center gap-2 mb-4">
        <ImageIcon className="h-5 w-5 text-purple-400" />
        Imágenes del Post (Carrusel / Simple)
      </h2>

      {/* Thumbnail Display */}
      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-4 mb-4">
          {images.map((img, idx) => (
            <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-slate-800 group/item bg-slate-950">
              <img src={img} alt={`Asset ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover/item:scale-105" />
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="absolute top-2 right-2 bg-black/60 hover:bg-red-600/90 text-white p-1.5 rounded-lg backdrop-blur-md opacity-0 group-hover/item:opacity-100 transition-all duration-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <span className="absolute bottom-2 left-2 bg-black/70 text-slate-300 text-[10px] px-1.5 py-0.5 rounded font-mono">
                {idx + 1}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Inputs for adding images */}
      <div className="w-full">
        
        {/* File Upload */}
        <label className="flex flex-col items-center justify-center border border-dashed border-slate-800 hover:border-indigo-500/50 rounded-2xl p-6 bg-slate-950/20 hover:bg-slate-950/40 cursor-pointer transition-all duration-300 group/upload text-center">
          <Plus className="h-8 w-8 text-slate-500 group-hover/upload:text-indigo-400 transition-colors" />
          <span className="text-sm text-slate-400 mt-2 font-medium">Subir archivos locales</span>
          <span className="text-xs text-slate-500 mt-1">PNG, JPG, WebP</span>
          <input type="file" multiple accept="image/*" onChange={onUpload} className="hidden" />
        </label>

      </div>
    </div>
  );
}
