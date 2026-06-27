import React, { useState } from "react";
import { BookOpen, Globe, Layers, Film, Image } from "lucide-react";
import { POST_TYPE_PRESETS } from "@/constants/presets";

// Custom SVG since lucide-react v1+ removed brand icons
const Instagram = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

interface GuidelinesEditorProps {
  generalGuidelines: string;
  setGeneralGuidelines: (text: string) => void;
  instagramGuidelines: string;
  setInstagramGuidelines: (text: string) => void;
  postTypeGuidelines: string;
  setPostTypeGuidelines: (text: string) => void;
  postType: "single_image" | "carousel" | "reel";
  setPostType: (type: "single_image" | "carousel" | "reel") => void;
  initialPresets: {
    single_image: string;
    carousel: string;
    reel: string;
  };
}

export default function GuidelinesEditor({
  generalGuidelines,
  setGeneralGuidelines,
  instagramGuidelines,
  setInstagramGuidelines,
  postTypeGuidelines,
  setPostTypeGuidelines,
  postType,
  setPostType,
  initialPresets
}: GuidelinesEditorProps) {
  const [activeTab, setActiveTab] = useState<"general" | "instagram" | "post_type">("general");

  const handleSelectPostType = (type: "single_image" | "carousel" | "reel") => {
    setPostType(type);
    const presetText = initialPresets[type];
    if (presetText !== undefined) {
      setPostTypeGuidelines(presetText);
    }
  };

  return (
    <div className="relative group rounded-3xl bg-slate-900/30 border border-slate-800/50 p-6 backdrop-blur-md shadow-xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <h2 className="text-md font-bold tracking-wide text-slate-200 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-pink-400" />
          Configuración del Agente
        </h2>
      </div>

      {/* Post Format Selector */}
      <div className="flex flex-col gap-2 p-4 rounded-2xl bg-slate-950/40 border border-slate-800/50 mb-5">
        <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
          Tipo de Publicación / Formato:
        </span>
        <div className="grid grid-cols-3 gap-2">
          {POST_TYPE_PRESETS.map((preset) => {
            const isSelected = postType === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPostType(preset.id)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all duration-300 ${
                  isSelected
                    ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 border-indigo-500/50 shadow-inner"
                    : "bg-slate-900/20 hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 border-slate-800/80"
                }`}
              >
                {preset.id === "single_image" && <Image className="h-4 w-4" />}
                {preset.id === "carousel" && <Layers className="h-4 w-4" />}
                {preset.id === "reel" && <Film className="h-4 w-4" />}
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-slate-800/60 mb-4 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab("general")}
          className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-all duration-300 ${
            activeTab === "general"
              ? "border-pink-500 text-pink-400 bg-pink-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          <span>1. General</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("instagram")}
          className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-all duration-300 ${
            activeTab === "instagram"
              ? "border-pink-500 text-pink-400 bg-pink-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Instagram className="h-3.5 w-3.5" />
          <span>2. Instagram</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("post_type")}
          className={`flex items-center gap-1.5 px-4 py-2.5 border-b-2 transition-all duration-300 ${
            activeTab === "post_type"
              ? "border-pink-500 text-pink-400 bg-pink-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          {postType === "single_image" && <Image className="h-3.5 w-3.5" />}
          {postType === "carousel" && <Layers className="h-3.5 w-3.5" />}
          {postType === "reel" && <Film className="h-3.5 w-3.5" />}
          <span>
            3. Formato ({postType === "single_image" ? "Imagen" : postType === "carousel" ? "Carrusel" : "Reel"})
          </span>
        </button>
      </div>

      {/* Level description tip */}
      <div className="text-[11px] text-slate-400 bg-slate-950/60 p-3 rounded-2xl border border-slate-900/60 mb-3 flex items-start gap-2">
        <span className="mt-0.5 text-indigo-400 font-extrabold flex-shrink-0">💡 Detalle:</span>
        <p className="leading-relaxed">
          {activeTab === "general" &&
            "Define el tono general de la marca, palabras que deben evitarse y los valores corporativos a evaluar."}
          {activeTab === "instagram" &&
            "Establece reglas específicas de Instagram, como uso de hashtags, CTAs para esta red o formato de emojis."}
          {activeTab === "post_type" &&
            `Alinea el post con los requisitos del formato. Actualmente configurado para ${
              postType === "single_image" ? "una Imagen Única" : postType === "carousel" ? "un Carrusel" : "un Reel / Video"
            }.`}
        </p>
      </div>

      {/* Editor Textarea */}
      <textarea
        value={
          activeTab === "general"
            ? generalGuidelines
            : activeTab === "instagram"
            ? instagramGuidelines
            : postTypeGuidelines
        }
        onChange={(e) => {
          const val = e.target.value;
          if (activeTab === "general") {
            setGeneralGuidelines(val);
          } else if (activeTab === "instagram") {
            setInstagramGuidelines(val);
          } else {
            setPostTypeGuidelines(val);
          }
        }}
        placeholder="Ingresa los lineamientos específicos para esta pestaña..."
        className="w-full h-44 bg-slate-950/50 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/30 rounded-2xl p-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none transition-all duration-300 resize-none font-mono text-xs leading-relaxed"
      />
    </div>
  );
}
