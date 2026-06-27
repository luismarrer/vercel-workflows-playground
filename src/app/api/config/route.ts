import { NextResponse } from "next/server";

function hasValidKey(key: string | undefined): boolean {
  if (!key) return false;
  const trimmed = key.trim();
  if (trimmed.startsWith("****") || trimmed.includes("dummy") || trimmed === "") {
    return false;
  }
  return true;
}

export async function GET() {
  const deepseek = hasValidKey(process.env.DEEPSEEK_API_KEY) || hasValidKey(process.env.DEEPSEEK_API);
  const gemini = hasValidKey(process.env.GEMINI_API_KEY) || 
                 hasValidKey(process.env.Google) || 
                 hasValidKey(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
  const openai = hasValidKey(process.env.OPENAI_API_KEY);

  return NextResponse.json({
    serverKeys: {
      deepseek,
      gemini,
      openai
    }
  });
}
