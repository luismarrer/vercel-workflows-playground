import { useState, useEffect, useRef } from "react";
import { ApiKeys, StepsProgress, ValidationReport } from "@/types/validation";

const isDummyKey = (key: string | undefined): boolean => {
  if (!key) return true;
  const trimmed = key.trim();
  return trimmed.startsWith("****") || trimmed.includes("dummy") || trimmed === "";
};

export interface InitialGuidelines {
  general: string;
  instagram: string;
  presets: {
    single_image: string;
    carousel: string;
    reel: string;
  };
}

export function useValidationWorkflow(initialGuidelines?: InitialGuidelines) {
  // Inputs
  const [images, setImages] = useState<string[]>([]);
  const [postText, setPostText] = useState("");
  const [generalGuidelines, setGeneralGuidelines] = useState(initialGuidelines?.general || "");
  const [instagramGuidelines, setInstagramGuidelines] = useState(initialGuidelines?.instagram || "");
  const [postTypeGuidelines, setPostTypeGuidelines] = useState(initialGuidelines?.presets?.single_image || "");
  const [postType, setPostType] = useState<"single_image" | "carousel" | "reel">("single_image");
  
  // API Keys Settings
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeys, setApiKeys] = useState<ApiKeys>({
    deepseek: "",
    gemini: "",
    openai: ""
  });
  const [serverKeys, setServerKeys] = useState({
    deepseek: false,
    gemini: false,
    openai: false
  });

  // Workflow Execution States
  const [runId, setRunId] = useState<string | null>(null);
  const [workflowStatus, setWorkflowStatus] = useState<"idle" | "running" | "completed" | "failed">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pollIntervalRef = useRef<any>(null);

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);
  
  // Step-by-Step Stepper Progress
  const [stepsProgress, setStepsProgress] = useState<StepsProgress>({
    getGuidelines: { status: "pending", message: "Esperando para obtener guidelines..." },
    buildPrompt: { status: "pending", message: "Esperando para construir el prompt..." },
    validate: { status: "pending", message: "Esperando para validar..." },
    getResponse: { status: "pending", message: "Esperando para obtener respuesta..." }
  });

  // Final validation results
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);
  const [imageAnalysisText, setImageAnalysisText] = useState<string | null>(null);

  // Load API keys from localStorage on mount
  useEffect(() => {
    const savedKeys = localStorage.getItem("validator_api_keys");
    if (savedKeys) {
      try {
        setApiKeys(JSON.parse(savedKeys));
      } catch (e) {
        console.error("Failed to parse saved API keys:", e);
      }
    }
  }, []);

  // Load server-side API keys status on mount
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.serverKeys) {
          setServerKeys(data.serverKeys);
        }
      })
      .catch((err) => console.error("Failed to load server keys config:", err));
  }, []);

  // Save API keys to localStorage
  const saveApiKeys = (keys: ApiKeys) => {
    setApiKeys(keys);
    localStorage.setItem("validator_api_keys", JSON.stringify(keys));
    setShowSettings(false);
  };

  // Image Upload helper (converts to Base64)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setImages(prev => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // Reset all workflow-related states
  const handleReset = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    setRunId(null);
    setWorkflowStatus("idle");
    setErrorMessage(null);
    setValidationReport(null);
    setImageAnalysisText(null);
    setStepsProgress({
      getGuidelines: { status: "pending", message: "Esperando para obtener guidelines..." },
      buildPrompt: { status: "pending", message: "Esperando para construir el prompt..." },
      validate: { status: "pending", message: "Esperando para validar..." },
      getResponse: { status: "pending", message: "Esperando para obtener respuesta..." }
    });
  };

  // Trigger Validation Workflow
  const handleRunValidation = async () => {
    handleReset();
    
    const hasDeepseek = !!((apiKeys.deepseek && !isDummyKey(apiKeys.deepseek)) || serverKeys.deepseek);
    const hasGemini = !!((apiKeys.gemini && !isDummyKey(apiKeys.gemini)) || serverKeys.gemini);
    const hasOpenai = !!((apiKeys.openai && !isDummyKey(apiKeys.openai)) || serverKeys.openai);

    if (images && images.length > 0 && !hasGemini && !hasOpenai) {
      setWorkflowStatus("failed");
      setErrorMessage("No se configuró ninguna clave de API para el análisis de imágenes. Por favor configura Gemini o OpenAI en Configuración.");
      setStepsProgress(prev => ({
        ...prev,
        getGuidelines: { status: "failed", message: "Falta la clave de Gemini o OpenAI." }
      }));
      return;
    }

    if (!hasDeepseek && !hasGemini && !hasOpenai) {
      setWorkflowStatus("failed");
      setErrorMessage("No se configuró ninguna clave de API. Por favor configura tus claves de API (DeepSeek, Gemini, u OpenAI) en Configuración.");
      setStepsProgress(prev => ({
        ...prev,
        getGuidelines: { status: "failed", message: "Faltan claves de API." }
      }));
      return;
    }

    setWorkflowStatus("running");
    
    setStepsProgress({
      getGuidelines: { status: "running", message: "Obteniendo los lineamientos de marca..." },
      buildPrompt: { status: "pending", message: "Esperando..." },
      validate: { status: "pending", message: "Esperando..." },
      getResponse: { status: "pending", message: "Esperando..." }
    });

    try {
      const cleanKeys = {
        deepseek: isDummyKey(apiKeys.deepseek) ? "" : apiKeys.deepseek,
        gemini: isDummyKey(apiKeys.gemini) ? "" : apiKeys.gemini,
        openai: isDummyKey(apiKeys.openai) ? "" : apiKeys.openai,
      };

      const response = await fetch("/api/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          images,
          text: postText,
          guidelines: {
            general: generalGuidelines,
            instagram: instagramGuidelines,
            postType: postTypeGuidelines,
            postTypeSelected: postType
          },
          apiKeys: cleanKeys
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to start workflow");
      }

      const { runId: newRunId } = await response.json();
      setRunId(newRunId);

      // Save inputs associated with this runId to localStorage
      const runInputs = {
        images,
        postText,
        generalGuidelines,
        instagramGuidelines,
        postTypeGuidelines,
        postType
      };
      localStorage.setItem(`run_inputs_${newRunId}`, JSON.stringify(runInputs));

      // Start reading progression stream
      readProgressStream(newRunId);
      // Also start polling in parallel as a fallback safety net (e.g. if the stream hangs or is buffered)
      pollRunStatus(newRunId);
    } catch (err: any) {
      console.error(err);
      setWorkflowStatus("failed");
      setErrorMessage(err.message || "An error occurred starting the workflow.");
      setStepsProgress(prev => ({
        ...prev,
        getGuidelines: { status: "failed", message: err.message || "Failed to start" }
      }));
    }
  };

  // Read Progress via Server-Sent Events (Event Stream)
  const readProgressStream = async (targetRunId: string) => {
    try {
      const response = await fetch(`/api/runs/${targetRunId}`, {
        headers: {
          "Accept": "text/event-stream"
        }
      });

      if (!response.ok || !response.body) {
        // Fallback to polling if stream is not supported or fails
        pollRunStatus(targetRunId);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            updateStepState(data);
          } catch (e) {
            console.error("Failed to parse progress chunk:", e);
          }
        }
      }

      // After stream finishes, fetch final result to verify
      try {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        const finalCheck = await fetch(`/api/runs/${targetRunId}`);
        if (finalCheck.ok) {
          const finalData = await finalCheck.json();
          if (finalData.status === "completed" && finalData.returnValue) {
            processFinalResults(finalData.returnValue);
          } else {
            setWorkflowStatus("failed");
            setErrorMessage(finalData.error || "Workflow did not complete successfully.");
          }
        } else {
          setWorkflowStatus("failed");
          setErrorMessage("Failed to fetch final workflow status.");
        }
      } catch (e: any) {
        setWorkflowStatus("failed");
        setErrorMessage(e.message || "Failed to verify workflow completion.");
      }
    } catch (err: any) {
      console.warn("Stream reading error, falling back to polling:", err);
      pollRunStatus(targetRunId);
    }
  };

  // Fallback Polling Logic
  const pollRunStatus = async (targetRunId: string) => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    pollIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/runs/${targetRunId}`);
        if (!response.ok) {
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
          setWorkflowStatus("failed");
          setErrorMessage("Failed to fetch run status.");
          return;
        }

        const data = await response.json();
        
        // Update statuses based on run status
        if (data.status === "completed") {
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
          processFinalResults(data.returnValue);
        } else if (data.status === "failed") {
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
          }
          setWorkflowStatus("failed");
          setErrorMessage("Workflow execution failed.");
          setStepsProgress(prev => ({
            getGuidelines: prev.getGuidelines.status === "running" ? { status: "failed", message: "Execution failed" } : prev.getGuidelines,
            buildPrompt: prev.buildPrompt.status === "running" ? { status: "failed", message: "Execution failed" } : prev.buildPrompt,
            validate: prev.validate.status === "running" ? { status: "failed", message: "Execution failed" } : prev.validate,
            getResponse: prev.getResponse.status === "running" ? { status: "failed", message: "Execution failed" } : prev.getResponse
          }));
        } else if (data.status === "running") {
          setStepsProgress(prev => {
            if (prev.getGuidelines.status === "running") {
              return {
                ...prev,
                getGuidelines: { status: "completed", message: "Lineamientos obtenidos con éxito." },
                buildPrompt: { status: "running", message: "Construyendo prompt..." }
              };
            }
            if (prev.buildPrompt.status === "running") {
              return {
                ...prev,
                buildPrompt: { status: "completed", message: "Prompt construido exitosamente." },
                validate: { status: "running", message: "Ejecutando validación..." }
              };
            }
            return prev;
          });
        }
      } catch (err) {
        console.error(err);
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        setWorkflowStatus("failed");
      }
    }, 1500);
  };

  // Update stepper state with SSE event
  const updateStepState = (event: { step: string; status: any; message: string; data?: any }) => {
    const { step, status, message, data } = event;
    
    setStepsProgress(prev => {
      const next = { ...prev };
      if (step === "get-guidelines") {
        next.getGuidelines = { status, message, data };
        if (status === "completed") {
          next.buildPrompt = { status: "running", message: "Analizando contenido y construyendo el prompt de validación..." };
        }
      } else if (step === "build-prompt") {
        next.buildPrompt = { status, message, data };
        if (data && data.description) {
          setImageAnalysisText(data.description);
        }
        if (status === "completed") {
          next.validate = { status: "running", message: "Ejecutando validación de marca contra lineamientos..." };
        }
      } else if (step === "validate") {
        next.validate = { status, message, data };
        if (status === "completed") {
          next.getResponse = { status: "running", message: "Procesando resultado de validación..." };
        }
      } else if (step === "get-response") {
        next.getResponse = { status, message, data };
      }
      return next;
    });
  };

  // Process and parse workflow results
  const processFinalResults = (returnValue: any) => {
    setWorkflowStatus("completed");
    setStepsProgress({
      getGuidelines: { status: "completed", message: "Lineamientos obtenidos con éxito." },
      buildPrompt: { status: "completed", message: "Prompt construido exitosamente." },
      validate: { status: "completed", message: "Validación ejecutada exitosamente." },
      getResponse: { status: "completed", message: "Validación completada con éxito." }
    });
    
    let report: ValidationReport;
    
    if (returnValue && returnValue.validation) {
      try {
        let cleaned = returnValue.validation.trim();
        if (cleaned.startsWith("```json")) {
          cleaned = cleaned.substring(7);
        } else if (cleaned.startsWith("```")) {
          cleaned = cleaned.substring(3);
        }
        if (cleaned.endsWith("```")) {
          cleaned = cleaned.substring(0, cleaned.length - 3);
        }
        report = JSON.parse(cleaned.trim());
      } catch (e) {
        report = {
          status: "warning",
          score: 60,
          guidelineChecks: [],
          visualFeedback: "Could not parse DeepSeek results dynamically.",
          textFeedback: returnValue.validation,
          suggestions: ["Check spelling", "Refine guidelines and retry"]
        };
      }
      setValidationReport(report);
    }

    if (returnValue && returnValue.imageAnalysis) {
      setImageAnalysisText(returnValue.imageAnalysis);
    }
  };

  // Apply a suggested post copy back into the editor
  const applySuggestedCopy = (suggestedText: string) => {
    setPostText(suggestedText);
  };

  // Sync URL -> State on mount (if runId exists in the URL)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlRunId = params.get("runId");
    if (urlRunId) {
      setRunId(urlRunId);
      setWorkflowStatus("running");
      
      // Attempt to restore inputs from localStorage
      const savedInputsStr = localStorage.getItem(`run_inputs_${urlRunId}`);
      if (savedInputsStr) {
        try {
          const savedInputs = JSON.parse(savedInputsStr);
          if (savedInputs.images) setImages(savedInputs.images);
          if (savedInputs.postText) setPostText(savedInputs.postText);
          if (savedInputs.generalGuidelines) setGeneralGuidelines(savedInputs.generalGuidelines);
          if (savedInputs.instagramGuidelines) setInstagramGuidelines(savedInputs.instagramGuidelines);
          if (savedInputs.postTypeGuidelines) setPostTypeGuidelines(savedInputs.postTypeGuidelines);
          if (savedInputs.postType) setPostType(savedInputs.postType);
        } catch (e) {
          console.error("Failed to restore inputs for run:", e);
        }
      }
      
      // Start reading progression stream
      readProgressStream(urlRunId);
      // Also start polling in parallel as a fallback safety net
      pollRunStatus(urlRunId);
    }
  }, []);

  // Sync State -> URL when runId changes
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (runId) {
      if (params.get("runId") !== runId) {
        params.set("runId", runId);
        const newUrl = `${window.location.pathname}?${params.toString()}`;
        window.history.pushState({}, "", newUrl);
      }
    } else {
      if (params.has("runId")) {
        params.delete("runId");
        const newUrl = params.toString() 
          ? `${window.location.pathname}?${params.toString()}` 
          : window.location.pathname;
        window.history.pushState({}, "", newUrl);
      }
    }
  }, [runId]);

  const hasDeepseek = !!((apiKeys.deepseek && !isDummyKey(apiKeys.deepseek)) || serverKeys.deepseek);
  const hasGemini = !!((apiKeys.gemini && !isDummyKey(apiKeys.gemini)) || serverKeys.gemini);
  const hasOpenai = !!((apiKeys.openai && !isDummyKey(apiKeys.openai)) || serverKeys.openai);

  const isLiveMode = hasDeepseek || hasGemini || hasOpenai;

  return {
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
    runId,
    workflowStatus,
    isLiveMode,
    hasDeepseek,
    hasGemini,
    hasOpenai,
    serverKeys,
    errorMessage,
    stepsProgress,
    validationReport,
    imageAnalysisText,
    runValidation: handleRunValidation,
    resetWorkflow: handleReset,
    removeImage,
    handleImageUpload,
    applySuggestedCopy
  };
}
