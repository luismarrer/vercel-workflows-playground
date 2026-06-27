import { generateText } from "ai";
import { createDeepSeek } from "@ai-sdk/deepseek";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { createGateway } from "@ai-sdk/gateway";
import fs from "fs";

// Simple custom .env parser
try {
  const envContent = fs.readFileSync(".env", "utf8");
  for (const line of envContent.split("\n")) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || "";
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
} catch (e) {}

async function guidelineValidationStep(
  imageAnalysis,
  text,
  guidelines,
  apiKeys
) {
  const deepseekKey = apiKeys.deepseek || process.env.DEEPSEEK_API_KEY || process.env.DEEPSEEK_API;
  const geminiKey = apiKeys.gemini || process.env.GEMINI_API_KEY || process.env.Google || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const openaiKey = apiKeys.openai || process.env.OPENAI_API_KEY;

  const useGateway = !!(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
  let model;
  let providerOptions = undefined;

  console.log("Resolved keys:", {
    deepseekKey: deepseekKey ? "exists" : "none",
    geminiKey: geminiKey ? "exists" : "none",
    openaiKey: openaiKey ? "exists" : "none",
    useGateway
  });

  if (deepseekKey) {
    if (useGateway) {
      console.log("Using DeepSeek via gateway...");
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
      console.log("Using DeepSeek directly...");
      const deepseek = createDeepSeek({ apiKey: deepseekKey });
      model = deepseek("deepseek-chat");
    }
  } else if (geminiKey) {
    console.log("Using Gemini...");
    const google = createGoogleGenerativeAI({ apiKey: geminiKey });
    model = google("gemini-2.5-flash");
  } else if (openaiKey) {
    console.log("Using OpenAI...");
    const openaiObj = createOpenAI({ apiKey: openaiKey });
    model = openaiObj("gpt-4o-mini");
  } else {
    throw new Error("No API keys found");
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

  console.log("Calling generateText...");
  const response = await generateText({
    model,
    providerOptions,
    prompt,
  });
  console.log("generateText response received!");
  return response.text;
}

guidelineValidationStep(
  "A modern coffee shop scene with a latte on a wooden table.",
  "Starting the day with the perfect cup of coffee. ☕✨ #coffeelover #morningvibes",
  {
    general: "Be engaging and use emojis.",
    instagram: "Include hashtags and keep under 2200 characters.",
    postType: "Showcase the product clearly.",
    postTypeSelected: "single_image"
  },
  {}
).then((res) => {
  console.log("SUCCESS!");
  console.log(res);
}).catch((err) => {
  console.error("FAILED:", err);
});
