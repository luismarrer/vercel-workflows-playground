import { getRun } from "workflow/api";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  props: { params: Promise<{ runId: string }> | { runId: string } }
) {
  try {
    const resolvedParams = await props.params;
    const { runId } = resolvedParams;

    const run = getRun(runId);
    if (!(await run.exists)) {
      return NextResponse.json({ error: "Workflow run not found" }, { status: 404 });
    }

    const status = await run.status;
    let returnValue = null;

    if (status === "completed") {
      returnValue = await run.returnValue;
    }

    let stream = null;
    try {
      stream = await run.readable;
    } catch (e) {
      console.warn("Could not retrieve readable stream for run:", e);
    }

    const acceptHeader = request.headers.get("accept") || "";
    if (acceptHeader.includes("text/event-stream") && stream) {
      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        },
      });
    }

    return NextResponse.json({
      runId,
      status,
      returnValue
    });
  } catch (err: any) {
    console.error("Error fetching run status:", err);
    return NextResponse.json({ error: err.message || "Failed to fetch run status" }, { status: 500 });
  }
}
