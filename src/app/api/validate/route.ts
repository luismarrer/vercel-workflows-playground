import { start } from "workflow/api";
import { instagramValidatorWorkflow } from "@/workflows/instagram-validator";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { images, text, guidelines, apiKeys } = await request.json();
    
    if (!text) {
      return NextResponse.json({ error: "Post copy/text is required" }, { status: 400 });
    }
    
    const run = await start(instagramValidatorWorkflow, [{
      images: images || [],
      text,
      guidelines: guidelines || {
        general: "",
        instagram: "",
        postType: "",
        postTypeSelected: "single_image"
      },
      apiKeys: apiKeys || {}
    }]);

    return NextResponse.json({
      message: "Validation workflow started successfully",
      runId: run.runId
    });
  } catch (err: any) {
    console.error("Error starting validation workflow:", err);
    return NextResponse.json({ error: err.message || "Failed to start workflow" }, { status: 500 });
  }
}
