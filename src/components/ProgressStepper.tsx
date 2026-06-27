import React from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { StepsProgress } from "@/types/validation";

interface ProgressStepperProps {
  workflowStatus: "idle" | "running" | "completed" | "failed";
  stepsProgress: StepsProgress;
  errorMessage: string | null;
}

export default function ProgressStepper({
  workflowStatus,
  stepsProgress,
  errorMessage
}: ProgressStepperProps) {
  if (workflowStatus !== "running" && workflowStatus !== "failed") return null;

  return (
    <div className="space-y-6">
      {/* Running State: Stepper */}
      {workflowStatus === "running" && (
        <div className="rounded-3xl bg-slate-900/30 border border-slate-800/60 p-6 backdrop-blur-md shadow-xl space-y-6">
          <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase">Ejecución del Workflow</h3>
          
          <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800">
            
            {/* Step 1: Obtener lineamientos */}
            <div className="flex gap-4 relative">
              <div className={`z-10 flex items-center justify-center h-8.5 w-8.5 rounded-full border shadow-md transition-all duration-500 ${
                stepsProgress.getGuidelines.status === "completed"
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                  : stepsProgress.getGuidelines.status === "running"
                  ? "bg-indigo-500/20 border-indigo-500 text-indigo-400 animate-pulse"
                  : stepsProgress.getGuidelines.status === "failed"
                  ? "bg-red-500/20 border-red-500 text-red-400"
                  : "bg-slate-950 border-slate-800 text-slate-600"
              }`}>
                {stepsProgress.getGuidelines.status === "completed" ? (
                  <CheckCircle2 className="h-4.5 w-4.5" />
                ) : stepsProgress.getGuidelines.status === "running" ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : stepsProgress.getGuidelines.status === "failed" ? (
                  <XCircle className="h-4.5 w-4.5" />
                ) : (
                  <span className="text-xs font-bold">1</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-200">Paso 1: Obtener lineamientos</h4>
                <p className="text-xs text-slate-400 mt-1">{stepsProgress.getGuidelines.message}</p>
              </div>
            </div>

            {/* Step 2: Construir el prompt */}
            <div className="flex gap-4 relative">
              <div className={`z-10 flex items-center justify-center h-8.5 w-8.5 rounded-full border shadow-md transition-all duration-500 ${
                stepsProgress.buildPrompt.status === "completed"
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                  : stepsProgress.buildPrompt.status === "running"
                  ? "bg-blue-500/20 border-blue-500 text-blue-400 animate-pulse"
                  : stepsProgress.buildPrompt.status === "failed"
                  ? "bg-red-500/20 border-red-500 text-red-400"
                  : "bg-slate-950 border-slate-800 text-slate-600"
              }`}>
                {stepsProgress.buildPrompt.status === "completed" ? (
                  <CheckCircle2 className="h-4.5 w-4.5" />
                ) : stepsProgress.buildPrompt.status === "running" ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : stepsProgress.buildPrompt.status === "failed" ? (
                  <XCircle className="h-4.5 w-4.5" />
                ) : (
                  <span className="text-xs font-bold">2</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-200">Paso 2: Construir el prompt</h4>
                <p className="text-xs text-slate-400 mt-1">{stepsProgress.buildPrompt.message}</p>
              </div>
            </div>

            {/* Step 3: Validar */}
            <div className="flex gap-4 relative">
              <div className={`z-10 flex items-center justify-center h-8.5 w-8.5 rounded-full border shadow-md transition-all duration-500 ${
                stepsProgress.validate.status === "completed"
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                  : stepsProgress.validate.status === "running"
                  ? "bg-purple-500/20 border-purple-500 text-purple-400 animate-pulse"
                  : stepsProgress.validate.status === "failed"
                  ? "bg-red-500/20 border-red-500 text-red-400"
                  : "bg-slate-950 border-slate-800 text-slate-600"
              }`}>
                {stepsProgress.validate.status === "completed" ? (
                  <CheckCircle2 className="h-4.5 w-4.5" />
                ) : stepsProgress.validate.status === "running" ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : stepsProgress.validate.status === "failed" ? (
                  <XCircle className="h-4.5 w-4.5" />
                ) : (
                  <span className="text-xs font-bold">3</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-200">Paso 3: Validar</h4>
                <p className="text-xs text-slate-400 mt-1">{stepsProgress.validate.message}</p>
              </div>
            </div>

            {/* Step 4: Obtener respuesta */}
            <div className="flex gap-4 relative">
              <div className={`z-10 flex items-center justify-center h-8.5 w-8.5 rounded-full border shadow-md transition-all duration-500 ${
                stepsProgress.getResponse.status === "completed"
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                  : stepsProgress.getResponse.status === "running"
                  ? "bg-amber-500/20 border-amber-500 text-amber-400 animate-pulse"
                  : stepsProgress.getResponse.status === "failed"
                  ? "bg-red-500/20 border-red-500 text-red-400"
                  : "bg-slate-950 border-slate-800 text-slate-600"
              }`}>
                {stepsProgress.getResponse.status === "completed" ? (
                  <CheckCircle2 className="h-4.5 w-4.5" />
                ) : stepsProgress.getResponse.status === "running" ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : stepsProgress.getResponse.status === "failed" ? (
                  <XCircle className="h-4.5 w-4.5" />
                ) : (
                  <span className="text-xs font-bold">4</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-200">Paso 4: Obtener respuesta</h4>
                <p className="text-xs text-slate-400 mt-1">{stepsProgress.getResponse.message}</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Error Message */}
      {workflowStatus === "failed" && errorMessage && (
        <div className="rounded-2xl border border-red-900/30 bg-red-950/20 p-5 flex gap-3 text-red-300">
          <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold">Error en la validación</h4>
            <p className="text-xs text-red-400/90">{errorMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
