import React, { useState } from "react";
import { 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Clipboard, 
  Check, 
  Sparkles,
  Globe,
  Layers
} from "lucide-react";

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
import { ValidationReport } from "@/types/validation";

interface ReportViewProps {
  validationReport: ValidationReport | null;
  imageAnalysisText: string | null;
  postText: string;
  onReset: () => void;
  onApplyTextSuggestion: (suggestion: string) => void;
}

export default function ReportView({
  validationReport,
  imageAnalysisText,
  postText,
  onReset,
  onApplyTextSuggestion
}: ReportViewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "visual" | "text" | "suggestions">("overview");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!validationReport) return null;

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="rounded-3xl border border-slate-800/60 bg-slate-950/40 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col">
      
      {/* Score and Status Header */}
      <div className="p-6 border-b border-slate-800/60 flex items-center justify-between bg-slate-900/30">
        <div className="flex items-center gap-4">
          
          {/* Gauge Score representation */}
          <div className="relative h-16 w-16 flex items-center justify-center rounded-full bg-slate-950 border border-slate-800 shadow-inner">
            <svg className="absolute inset-0 -rotate-90 transform h-16 w-16 p-1">
              <circle
                cx="28"
                cy="28"
                r="25"
                stroke="#1e293b"
                strokeWidth="3.5"
                fill="transparent"
                className="translate-x-1 translate-y-1"
              />
              <circle
                cx="28"
                cy="28"
                r="25"
                stroke={
                  validationReport.status === "pass"
                    ? "#10b981"
                    : validationReport.status === "warning"
                    ? "#f59e0b"
                    : "#ef4444"
                }
                strokeWidth="3.5"
                fill="transparent"
                strokeDasharray={157}
                strokeDashoffset={157 - (157 * validationReport.score) / 100}
                strokeLinecap="round"
                className="translate-x-1 translate-y-1 transition-all duration-1000 ease-out"
              />
            </svg>
            <span className="font-extrabold text-sm text-slate-100">{validationReport.score}%</span>
          </div>

          <div>
            <h3 className="font-bold text-slate-200">Resultado de Auditoría</h3>
            <div className="flex items-center gap-1.5 mt-1.5">
              {validationReport.status === "pass" ? (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 tracking-wider uppercase">
                  Cumple Lineamientos
                </span>
              ) : validationReport.status === "warning" ? (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 tracking-wider uppercase">
                  Revisión Sugerida
                </span>
              ) : (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 tracking-wider uppercase">
                  No Cumple Lineamientos
                </span>
              )}
            </div>
          </div>

        </div>

        <button 
          onClick={onReset} 
          className="p-2 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700/50"
          title="Nueva Validación"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs selector */}
      <div className="grid grid-cols-4 border-b border-slate-800/60 bg-slate-900/10 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("overview")}
          className={`py-3 transition-colors border-b-2 ${
            activeTab === "overview"
              ? "border-indigo-500 text-indigo-400 bg-slate-800/10"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/5"
          }`}
        >
          General
        </button>
        <button
          onClick={() => setActiveTab("visual")}
          className={`py-3 transition-colors border-b-2 ${
            activeTab === "visual"
              ? "border-indigo-500 text-indigo-400 bg-slate-800/10"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/5"
          }`}
        >
          Visual
        </button>
        <button
          onClick={() => setActiveTab("text")}
          className={`py-3 transition-colors border-b-2 ${
            activeTab === "text"
              ? "border-indigo-500 text-indigo-400 bg-slate-800/10"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/5"
          }`}
        >
          Texto
        </button>
        <button
          onClick={() => setActiveTab("suggestions")}
          className={`py-3 transition-colors border-b-2 ${
            activeTab === "suggestions"
              ? "border-indigo-500 text-indigo-400 bg-slate-800/10"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/5"
          }`}
        >
          Mejoras
        </button>
      </div>

      {/* Tab Contents */}
      <div className="p-6 flex-1 overflow-y-auto max-h-[400px] text-sm">
        
        {/* 1. Overview: Checklist */}
        {activeTab === "overview" && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-300 mb-2">Chequeo de Lineamientos</h4>
            {validationReport.guidelineChecks && validationReport.guidelineChecks.length > 0 ? (
              <div className="space-y-5">
                {/* 1. General group */}
                {(() => {
                  const generalChecks = validationReport.guidelineChecks.filter(
                    (c) => c.level === "general" || !c.level
                  );
                  if (generalChecks.length === 0) return null;
                  return (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-400 uppercase tracking-wider pl-1">
                        <Globe className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Lineamientos Generales</span>
                      </div>
                      <div className="space-y-2">
                        {generalChecks.map((check, idx) => (
                          <div
                            key={`gen-${idx}`}
                            className="flex gap-3 bg-slate-950/30 border border-slate-800/60 p-3 rounded-2xl animate-fade-in"
                          >
                            {check.status === "pass" ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                            ) : check.status === "warning" ? (
                              <AlertCircle className="h-4.5 w-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="h-4.5 w-4.5 text-red-500 flex-shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-200 block text-xs">{check.guideline}</span>
                              <p className="text-[11px] text-slate-400">{check.notes}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 2. Instagram group */}
                {(() => {
                  const instagramChecks = validationReport.guidelineChecks.filter((c) => c.level === "instagram");
                  if (instagramChecks.length === 0) return null;
                  return (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-400 uppercase tracking-wider pl-1">
                        <Instagram className="h-3.5 w-3.5 text-pink-400" />
                        <span>Lineamientos de Instagram</span>
                      </div>
                      <div className="space-y-2">
                        {instagramChecks.map((check, idx) => (
                          <div
                            key={`ig-${idx}`}
                            className="flex gap-3 bg-slate-950/30 border border-slate-800/60 p-3 rounded-2xl animate-fade-in"
                          >
                            {check.status === "pass" ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                            ) : check.status === "warning" ? (
                              <AlertCircle className="h-4.5 w-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="h-4.5 w-4.5 text-red-500 flex-shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-200 block text-xs">{check.guideline}</span>
                              <p className="text-[11px] text-slate-400">{check.notes}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 3. Post Type group */}
                {(() => {
                  const postTypeChecks = validationReport.guidelineChecks.filter((c) => c.level === "post_type");
                  if (postTypeChecks.length === 0) return null;
                  return (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-400 uppercase tracking-wider pl-1">
                        <Layers className="h-3.5 w-3.5 text-purple-400" />
                        <span>Lineamientos del Formato</span>
                      </div>
                      <div className="space-y-2">
                        {postTypeChecks.map((check, idx) => (
                          <div
                            key={`type-${idx}`}
                            className="flex gap-3 bg-slate-950/30 border border-slate-800/60 p-3 rounded-2xl animate-fade-in"
                          >
                            {check.status === "pass" ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                            ) : check.status === "warning" ? (
                              <AlertCircle className="h-4.5 w-4.5 text-amber-400 flex-shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="h-4.5 w-4.5 text-red-500 flex-shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-200 block text-xs">{check.guideline}</span>
                              <p className="text-[11px] text-slate-400">{check.notes}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No se devolvieron chequeos específicos.</p>
            )}
          </div>
        )}

        {/* 2. Visual Content Feed */}
        {activeTab === "visual" && (
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="bg-indigo-950/10 border border-indigo-900/20 p-4 rounded-2xl">
                <h4 className="font-bold text-xs text-indigo-400 uppercase tracking-wider mb-2">Evaluación de Composición Visual</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{validationReport.visualFeedback}</p>
              </div>

              {imageAnalysisText && (
                <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-2xl space-y-2">
                  <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Descripción Detallada (Vision Model)</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed whitespace-pre-wrap">{imageAnalysisText}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Text Alignment */}
        {activeTab === "text" && (
          <div className="space-y-4">
            <div className="bg-amber-950/10 border border-amber-900/20 p-4 rounded-2xl">
              <h4 className="font-bold text-xs text-amber-400 uppercase tracking-wider mb-2">Evaluación del Texto Copywriter</h4>
              <p className="text-xs text-slate-300 leading-relaxed">{validationReport.textFeedback}</p>
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/40">
              <div className="bg-slate-900/50 px-4 py-2 border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Texto Original Evaluado
              </div>
              <p className="p-4 text-xs text-slate-300 font-mono whitespace-pre-wrap bg-slate-950/20 leading-relaxed">
                {postText}
              </p>
            </div>
          </div>
        )}

        {/* 4. Suggestions Checklist */}
        {activeTab === "suggestions" && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-300 mb-2">Acciones para Optimizar</h4>
            
            {validationReport.suggestions && validationReport.suggestions.length > 0 ? (
              <div className="space-y-3">
                {validationReport.suggestions.map((suggestion, idx) => {
                  // Determine if suggestion is likely a text copy rewrite (e.g. starts with emojis, has length, doesn't contain action verbs)
                  // Let's offer a button for applying copy for all suggestions, but format it as "Aplicar al Post"
                  return (
                    <div key={idx} className="flex flex-col gap-2 bg-slate-950/30 border border-slate-800/60 p-3 rounded-2xl group/suggestion">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex gap-2">
                          <span className="h-5 w-5 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400 text-xs font-bold flex-shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="text-xs text-slate-300 leading-relaxed">{suggestion}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(suggestion, idx)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors opacity-0 group-hover/suggestion:opacity-100 flex-shrink-0"
                          title="Copiar al portapapeles"
                        >
                          {copiedIndex === idx ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Clipboard className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      
                      {/* One-click apply suggestion to original text copy */}
                      <div className="flex justify-end opacity-0 group-hover/suggestion:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onApplyTextSuggestion(suggestion)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 text-[10px] font-bold transition-all border border-indigo-500/20"
                        >
                          <Sparkles className="h-3 w-3" />
                          Aplicar al Editor
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No se devolvieron sugerencias específicas.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
