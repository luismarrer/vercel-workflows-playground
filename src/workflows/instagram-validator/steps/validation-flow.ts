import { generateText } from "ai";
import { createDeepSeek } from "@ai-sdk/deepseek";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { createGateway } from "@ai-sdk/gateway";
import { WorkflowInput } from "../types";
import { analyzeImagesHelper } from "./image-analysis";

function cleanApiKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  const trimmed = key.trim();
  if (trimmed.startsWith("****") || trimmed.includes("dummy") || trimmed === "") {
    return undefined;
  }
  return trimmed;
}

// Paso 1: Obtener los guidelines
export async function getGuidelinesStep(guidelines: WorkflowInput['guidelines']) {
  "use step";
  return guidelines;
}

// Paso 2: Construir el prompt
export async function buildPromptStep(
  images: string[],
  text: string,
  guidelines: WorkflowInput['guidelines'],
  apiKeys: WorkflowInput['apiKeys']
) {
  "use step";

  let imageAnalysis = "No images provided for analysis.";
  if (images && images.length > 0) {
    imageAnalysis = await analyzeImagesHelper(images, apiKeys);
  }

  const prompt = `
You are an expert Instagram quality assurance and brand alignment auditor.
Analyze the proposed Instagram post based on the following input:

---
POST COPY:
"""
${text}
"""

---
VISUAL CONTENT ANALYSIS (FROM VISION MODEL):
"""
${imageAnalysis}
"""

---
LEVEL 1: GENERAL SOCIAL MEDIA GUIDELINES:
"""
${guidelines.general}
"""

---
LEVEL 2: INSTAGRAM-SPECIFIC GUIDELINES:
"""
${guidelines.instagram}
"""

---
LEVEL 3: POST TYPE GUIDELINES (Format Selected: ${guidelines.postTypeSelected}):
"""
${guidelines.postType}
"""

---
Please evaluate the post copy and visual description against these three levels of guidelines.
You MUST return your response as a JSON object with the following structure:
{
  "status": "pass" | "warning" | "fail",
  "score": number, // 0 to 100
  "guidelineChecks": Array<{
    "guideline": string, // Name of the guideline evaluated
    "level": "general" | "instagram" | "post_type", // The level this guideline belongs to
    "status": "pass" | "warning" | "fail",
    "notes": string // Brief reason for the status
  }>,
  "visualFeedback": string, // Feedback on images and composition based on Instagram and Post Type requirements
  "textFeedback": string, // Feedback on copy text, grammar, and hashtags
  "suggestions": Array<string> // Actionable items to improve the post (e.g., specific rewrites, hashtags)
}

Do not include markdown code block formatting (like \`\`\`json) or any additional text outside the JSON. Return only raw JSON.
`;

  return {
    prompt,
    imageAnalysis
  };
}

// Paso 3: Validar
export async function validateStep(prompt: string, apiKeys: WorkflowInput['apiKeys']) {
  "use step";

  const deepseekKey = cleanApiKey(apiKeys.deepseek) || 
                      cleanApiKey(process.env.DEEPSEEK_API_KEY) || 
                      cleanApiKey(process.env.DEEPSEEK_API);
  const geminiKey = cleanApiKey(apiKeys.gemini) || 
                    cleanApiKey(process.env.GEMINI_API_KEY) || 
                    cleanApiKey(process.env.Google) || 
                    cleanApiKey(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
  const openaiKey = apiKeys.openai || cleanApiKey(process.env.OPENAI_API_KEY);

  const useGateway = !!(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
  let model;
  let providerOptions: any = undefined;

  if (deepseekKey) {
    if (useGateway) {
      const gateway = createGateway();
      model = gateway("deepseek/deepseek-chat");
      providerOptions = {
        gateway: {
          byok: {
            deepseek: [{ apiKey: deepseekKey }],
          },
        },
      };
    } else {
      const deepseek = createDeepSeek({ apiKey: deepseekKey });
      model = deepseek("deepseek-chat");
    }
  } else if (geminiKey) {
    if (useGateway) {
      const gateway = createGateway();
      model = gateway("google/gemini-2.5-flash");
      providerOptions = {
        gateway: {
          byok: {
            google: [{ apiKey: geminiKey }],
          },
        },
      };
    } else {
      const google = createGoogleGenerativeAI({ apiKey: geminiKey });
      model = google("gemini-2.5-flash");
    }
  } else if (openaiKey) {
    if (useGateway) {
      const gateway = createGateway();
      model = gateway("openai/gpt-4o-mini");
      providerOptions = {
        gateway: {
          byok: {
            openai: [{ apiKey: openaiKey }],
          },
        },
      };
    } else {
      const openaiObj = createOpenAI({ apiKey: openaiKey });
      model = openaiObj("gpt-4o-mini");
    }
  } else {
    throw new Error("No API keys configured for guideline validation. Please configure DeepSeek, Gemini, or OpenAI API keys.");
  }

  const response = await generateText({
    model,
    providerOptions,
    prompt,
  });

  return response.text;
}

// Paso 4: Obtener respuesta
export async function getResponseStep(rawResult: string) {
  "use step";

  let parsedResult;
  try {
    let cleaned = rawResult.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.substring(7);
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.substring(3);
    }
    if (cleaned.endsWith("```")) {
      cleaned = cleaned.substring(0, cleaned.length - 3);
    }
    parsedResult = JSON.parse(cleaned.trim());
  } catch (e) {
    parsedResult = {
      status: "warning",
      score: 50,
      textFeedback: "Failed to parse DeepSeek output as JSON.",
      rawOutput: rawResult,
      suggestions: ["Please review the raw output."]
    };
  }

  return parsedResult;
}
