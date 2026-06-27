import { getWritable } from "workflow";

export async function writeProgress(
  step: string,
  status: "pending" | "running" | "completed" | "failed",
  message: string,
  data?: any
) {
  "use step";
  try {
    const writable = getWritable<string>();
    const writer = writable.getWriter();
    await writer.write(JSON.stringify({ step, status, message, data }) + "\n");
    writer.releaseLock();
  } catch (err) {
    console.error("Error writing progress to stream:", err);
  }
}
