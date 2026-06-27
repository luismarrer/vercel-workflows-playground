"use client";

import React from "react";
import {
  Settings,
  FileText,
  Play,
  Sparkles,
  Loader2,
  Info,
  Gauge
} from "lucide-react";

import { useValidationWorkflow, InitialGuidelines } from "@/hooks/useValidationWorkflow";
import SettingsModal from "@/components/SettingsModal";
import ImageSelector from "@/components/ImageSelector";
import GuidelinesEditor from "@/components/GuidelinesEditor";
import ProgressStepper from "@/components/ProgressStepper";
import ReportView from "@/components/ReportView";

interface MainValidatorProps {
  initialGuidelines: InitialGuidelines;
}

export default function MainValidator({ initialGuidelines }: MainValidatorProps) {
  const {
    images,
    setImages,
    postText,
    setPostText,
    generalGuidelines,
    setGeneralGuidelines,
    instagramGuidelines,
    setInstagramGuidelines,
    postTypeGuidelines,
    setPostTypeGuidelines,
    postType,
    setPostType,
    showSettings,
    setShowSettings,
    apiKeys,
    saveApiKeys,
    workflowStatus,
    errorMessage,
    stepsProgress,
    validationReport,
    imageAnalysisText,
    runValidation,
    resetWorkflow,
    removeImage,
    handleImageUpload,
    applySuggestedCopy,
    isLiveMode,
    hasDeepseek,
    hasGemini,
    hasOpenai
  } = useValidationWorkflow(initialGuidelines);

  const loadDemoCoffee = async () => {
    try {
      // 1. Fetch coffee description text
      const descRes = await fetch("/coffee-desc.txt");
      if (descRes.ok) {
        const text = await descRes.text();
        setPostText(text);
      }

      // 2. Fetch coffee image and convert to base64
      const imgRes = await fetch("/coffee.jpg");
      if (imgRes.ok) {
        const blob = await imgRes.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setImages([reader.result]);
          }
        };
        reader.readAsDataURL(blob);
      }

      // 3. Fetch coffee general guidelines
      const guidelinesRes = await fetch("/coffee-general.md");
      if (guidelinesRes.ok) {
        const guidelinesText = await guidelinesRes.text();
        setGeneralGuidelines(guidelinesText);
      }
    } catch (error) {
      console.error("Error loading coffee demo:", error);
    }
  };

  return (
    <main className="flex-1 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-neutral-950 to-black text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">

      {/* Premium Header */}
      <header className="border-b border-slate-800/60 bg-black/40 backdrop-blur-xl px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-2 rounded-xl shadow-lg shadow-purple-500/20 animate-pulse">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
              IG Post Workflow Validator
            </h1>
            <p className="text-xs text-slate-400 font-medium">Powered by Vercel Workflows</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/luismarrer/vercel-workflows-playground"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/50 hover:border-slate-600/80 text-sm font-semibold transition-all duration-300 shadow-inner group"
          >
            <svg
              className="h-4 w-4 text-slate-400 group-hover:scale-110 transition-transform duration-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
              <path d="M9 18c-4.51 2-5-2-7-2" />
            </svg>
            <span>GitHub</span>
          </a>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/50 hover:border-slate-600/80 text-sm font-semibold transition-all duration-300 shadow-inner group"
          >
            <Settings className="h-4 w-4 text-slate-400 group-hover:rotate-45 transition-transform duration-500" />
            <span>Configuración API</span>
          </button>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <div className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Panel: Inputs (7 Columns) */}
        <section className="lg:col-span-7 space-y-6">

          {/* Visual Assets (Images) */}
          <ImageSelector
            images={images}
            onUpload={handleImageUpload}
            onRemove={removeImage}
          />

          {/* Post Text Area */}
          <div className="relative group rounded-3xl bg-slate-900/30 border border-slate-800/50 p-6 backdrop-blur-md shadow-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

            <div className="flex items-center justify-between mb-4">
              <h2 className="text-md font-bold tracking-wide text-slate-200 flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-400" />
                Contenido del Post para Instagram
              </h2>
              <span className="text-xs text-slate-400 font-mono bg-slate-800/30 px-2 py-1 rounded">
                {postText.length} caracteres
              </span>
            </div>

            <textarea
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Escribe el texto de tu publicación aquí..."
              className="w-full h-44 bg-slate-950/50 border border-slate-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/30 rounded-2xl p-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none transition-all duration-300 resize-none font-sans"
            />
          </div>

          {/* Agent Guidelines & Configurations */}
          <GuidelinesEditor
            generalGuidelines={generalGuidelines}
            setGeneralGuidelines={setGeneralGuidelines}
            instagramGuidelines={instagramGuidelines}
            setInstagramGuidelines={setInstagramGuidelines}
            postTypeGuidelines={postTypeGuidelines}
            setPostTypeGuidelines={setPostTypeGuidelines}
            postType={postType}
            setPostType={setPostType}
            initialPresets={initialGuidelines.presets}
          />

        </section>

        {/* Right Panel: Stepper & Reports (5 Columns) */}
        <section className="lg:col-span-5 space-y-6 sticky top-24">

          {/* Action Trigger Card */}
          <div className="rounded-3xl bg-gradient-to-b from-slate-900/80 to-slate-950 border border-slate-800/80 p-6 backdrop-blur-md shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 h-40 w-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={runValidation}
                disabled={workflowStatus === "running" || !postText.trim()}
                className={`w-full relative flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-bold tracking-wide text-white transition-all duration-500 shadow-lg ${workflowStatus === "running" || !postText.trim()
                    ? "bg-slate-800 border border-slate-700/40 text-slate-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 shadow-purple-500/20 active:scale-[0.98] transform cursor-pointer border border-white/10"
                  }`}
              >
                {workflowStatus === "running" ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Validando Contenido...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5" />
                    <span>Iniciar Flujo de Validación</span>
                  </>
                )}
              </button>

              {/* API Mode Indicator & Warnings */}
              <div className="flex flex-col gap-2 bg-slate-950/40 px-4 py-3 rounded-xl border border-slate-800/50">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Info className="h-3.5 w-3.5 text-indigo-400" />
                    Estado de las APIs:
                  </span>
                  <span className="font-semibold">
                    {isLiveMode ? (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Conectado (API Keys)
                      </span>
                    ) : (
                      <span className="text-rose-400 font-bold">Sin llaves de API</span>
                    )}
                  </span>
                </div>

                {/* Specific key statuses */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-900/60 text-[10px] text-slate-400 font-mono">
                  <div className="flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${hasDeepseek ? "bg-emerald-400" : "bg-slate-700"}`} />
                    <span>DeepSeek</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${hasGemini ? "bg-emerald-400" : "bg-slate-700"}`} />
                    <span>Gemini</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${hasOpenai ? "bg-emerald-400" : "bg-slate-700"}`} />
                    <span>OpenAI</span>
                  </div>
                </div>

                {/* Warnings based on uploaded content */}
                {images.length > 0 && !hasGemini && !hasOpenai && (
                  <div className="text-[11px] text-amber-400 bg-amber-950/30 border border-amber-900/40 rounded-lg p-2 mt-1">
                    ⚠️ Tienes imágenes seleccionadas pero no hay clave de Gemini ni OpenAI. El análisis de imágenes fallará.
                  </div>
                )}
                {!isLiveMode && (
                  <div className="text-[11px] text-rose-400 bg-rose-950/30 border border-rose-900/40 rounded-lg p-2 mt-1 font-semibold">
                    ❌ Debes configurar al menos una clave de API (Configuración) para ejecutar la validación.
                  </div>
                )}
              </div>

              {/* Load Demo Post Button */}
              <button
                type="button"
                onClick={loadDemoCoffee}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 hover:border-indigo-500/50 text-indigo-300 hover:text-white text-xs font-bold transition-all duration-300 shadow-inner group active:scale-[0.98] transform cursor-pointer"
              >
                <span>☕ Precargar Post de Ejemplo (Café)</span>
              </button>
            </div>
          </div>

          {/* Stepper (Running and Failed Progress) */}
          <ProgressStepper
            workflowStatus={workflowStatus}
            stepsProgress={stepsProgress}
            errorMessage={errorMessage}
          />

          {/* Idle Placeholder */}
          {workflowStatus === "idle" && (
            <div className="rounded-3xl border border-slate-800/40 bg-slate-900/10 p-8 text-center backdrop-blur-sm min-h-[300px] flex flex-col items-center justify-center">
              <Gauge className="h-10 w-10 text-slate-600 mb-4 animate-pulse" />
              <h3 className="text-sm font-semibold text-slate-400">Sin validación activa</h3>
              <p className="text-xs text-slate-500 max-w-[280px] mx-auto mt-2">
                Completa los datos en el panel izquierdo y haz clic en "Iniciar Flujo" para ver el análisis de marca.
              </p>
            </div>
          )}

          {/* Completed State: Evaluation Report */}
          <ReportView
            validationReport={validationReport}
            imageAnalysisText={imageAnalysisText}
            postText={postText}
            onReset={resetWorkflow}
            onApplyTextSuggestion={applySuggestedCopy}
          />

        </section>

      </div>

      {/* Settings Modal (Collapsible overlay) */}
      <SettingsModal
        showSettings={showSettings}
        setShowSettings={setShowSettings}
        apiKeys={apiKeys}
        onSave={saveApiKeys}
      />

    </main>
  );
}
