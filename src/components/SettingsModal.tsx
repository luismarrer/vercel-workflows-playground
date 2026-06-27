import React from "react";
import { Settings } from "lucide-react";
import { ApiKeys } from "@/types/validation";

interface SettingsModalProps {
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
  apiKeys: ApiKeys;
  onSave: (keys: ApiKeys) => void;
}

export default function SettingsModal({
  showSettings,
  setShowSettings,
  apiKeys,
  onSave
}: SettingsModalProps) {
  if (!showSettings) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSave({
      deepseek: (formData.get("deepseek") as string) || "",
      gemini: (formData.get("gemini") as string) || "",
      openai: (formData.get("openai") as string) || ""
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-neutral-950 p-6 shadow-2xl relative">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-2">
          <Settings className="h-5 w-5 text-indigo-400" />
          Configurar Claves de API
        </h3>
        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
          Las llaves de API se guardan únicamente en el almacenamiento local de tu navegador (localStorage) para realizar llamadas directas.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">DeepSeek API Key (Obligatoria para validación real)</label>
            <input
              type="password"
              name="deepseek"
              defaultValue={apiKeys.deepseek}
              placeholder="sk-..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-700 focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">Gemini API Key (Para análisis de imágenes)</label>
            <input
              type="password"
              name="gemini"
              defaultValue={apiKeys.gemini}
              placeholder="AIzaSy..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-700 focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">OpenAI API Key (Alternativa para análisis de imágenes)</label>
            <input
              type="password"
              name="openai"
              defaultValue={apiKeys.openai}
              placeholder="sk-proj-..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-700 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-900">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-xs font-semibold text-white transition-all shadow-md"
            >
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
