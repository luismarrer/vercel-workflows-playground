import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { createGateway } from "@ai-sdk/gateway";
import { WorkflowInput } from "../types";

function cleanApiKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  const trimmed = key.trim();
  if (trimmed.startsWith("****") || trimmed.includes("dummy") || trimmed === "") {
    return undefined;
  }
  return trimmed;
}

export async function analyzeImagesHelper(images: string[], apiKeys: WorkflowInput['apiKeys']) {
  if (!images || images.length === 0) {
    return "No images provided for analysis.";
  }

  console.log("[imageAnalysisStep] Received apiKeys from client:", JSON.stringify({
    gemini: apiKeys.gemini ? `${apiKeys.gemini.substring(0, 5)}... (len: ${apiKeys.gemini.length})` : "none",
    openai: apiKeys.openai ? `${apiKeys.openai.substring(0, 5)}... (len: ${apiKeys.openai.length})` : "none",
  }));

  const geminiKey = cleanApiKey(apiKeys.gemini) || 
                    cleanApiKey(process.env.GEMINI_API_KEY) || 
                    cleanApiKey(process.env.Google) || 
                    cleanApiKey(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
  const openaiKey = cleanApiKey(apiKeys.openai) || 
                    cleanApiKey(process.env.OPENAI_API_KEY);

  console.log("[imageAnalysisStep] Resolved keys:", {
    geminiKey: geminiKey ? `${geminiKey.substring(0, 5)}... (len: ${geminiKey.length})` : "none",
    openaiKey: openaiKey ? `${openaiKey.substring(0, 5)}... (len: ${openaiKey.length})` : "none",
  });

  const useGateway = !!(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);


  let model;
  let providerOptions: any = undefined;

  if (useGateway) {
    const gateway = createGateway();
    if (geminiKey) {
      model = gateway("google/gemini-2.5-flash");
      providerOptions = {
        gateway: {
          byok: {
            google: [{ apiKey: geminiKey }],
          },
        },
      };
    } else if (openaiKey) {
      model = gateway("openai/gpt-4o-mini");
      providerOptions = {
        gateway: {
          byok: {
            openai: [{ apiKey: openaiKey }],
          },
        },
      };
    } else {
      throw new Error("No API keys configured for image analysis. Please configure either Gemini or OpenAI API keys in Settings or on the server environment.");
    }
  } else {
    if (geminiKey) {
      const google = createGoogleGenerativeAI({ apiKey: geminiKey });
      model = google("gemini-2.5-flash");
    } else if (openaiKey) {
      const openaiObj = createOpenAI({ apiKey: openaiKey });
      model = openaiObj("gpt-4o-mini");
    } else {
      throw new Error("No API keys configured for image analysis. Please configure either Gemini or OpenAI API keys in Settings or on the server environment.");
    }
  }

  const imageParts = images.map(img => {
    if (img.startsWith("data:")) {
      const match = img.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        return {
          type: 'image' as const,
          image: Buffer.from(match[2], 'base64'),
          mimeType: match[1]
        };
      }
    }
    return {
      type: 'image' as const,
      image: new URL(img),
    };
  });

  const response = await generateText({
    model,
    providerOptions,
    messages: [
      {
        role: "user",
        content: [
          { 
            type: "text", 
            text: "You are a professional social media creative director. " +
                  "Analyze these images for an Instagram post. Describe the visual content, " +
                  "any visible text (OCR), the layout, composition, color palette, and general vibe/tone. " +
                  "Identify any issues like low quality, poor readability, or branding mismatch. " +
                  "Be structured and clear in your descriptions." 
          },
          ...imageParts
        ]
      }
    ]
  });

  return response.text;
}

export async function imageAnalysisStep(images: string[], apiKeys: WorkflowInput['apiKeys']) {
  "use step";
  return analyzeImagesHelper(images, apiKeys);
}
