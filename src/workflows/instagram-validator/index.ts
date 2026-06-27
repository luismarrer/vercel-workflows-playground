import { WorkflowInput } from "./types";
import { writeProgress } from "./steps/progress";
import { 
  getGuidelinesStep, 
  buildPromptStep, 
  validateStep, 
  getResponseStep 
} from "./steps/validation-flow";

export * from "./types";

export async function instagramValidatorWorkflow(input: WorkflowInput) {
  "use workflow";

  // Paso 1: Obtener los guidelines
  await writeProgress("get-guidelines", "running", "Obteniendo los lineamientos de marca...");
  let guidelines;
  try {
    guidelines = await getGuidelinesStep(input.guidelines);
    await writeProgress("get-guidelines", "completed", "Lineamientos obtenidos con éxito.", { guidelines });
  } catch (err: any) {
    await writeProgress("get-guidelines", "failed", `Error al obtener lineamientos: ${err.message}`);
    throw err;
  }

  // Paso 2: Construir el prompt
  await writeProgress("build-prompt", "running", "Analizando contenido y construyendo el prompt de validación...");
  let prompt = "";
  let imageAnalysis = "";
  try {
    const buildResult = await buildPromptStep(input.images, input.text, guidelines, input.apiKeys);
    prompt = buildResult.prompt;
    imageAnalysis = buildResult.imageAnalysis;
    await writeProgress("build-prompt", "completed", "Prompt construido exitosamente.", { description: imageAnalysis });
  } catch (err: any) {
    await writeProgress("build-prompt", "failed", `Error al construir el prompt: ${err.message}`);
    throw err;
  }

  // Paso 3: Validar
  await writeProgress("validate", "running", "Ejecutando validación de marca contra lineamientos...");
  let rawResult = "";
  try {
    rawResult = await validateStep(prompt, input.apiKeys);
    await writeProgress("validate", "completed", "Validación ejecutada exitosamente.");
  } catch (err: any) {
    await writeProgress("validate", "failed", `Error en la validación: ${err.message}`);
    throw err;
  }

  // Paso 4: Obtener respuesta
  await writeProgress("get-response", "running", "Procesando resultado de validación...");
  let parsedResult;
  try {
    parsedResult = await getResponseStep(rawResult);
    await writeProgress("get-response", "completed", "Validación completada con éxito.", parsedResult);
  } catch (err: any) {
    await writeProgress("get-response", "failed", `Error al procesar la respuesta: ${err.message}`);
    throw err;
  }

  return {
    imageAnalysis,
    validation: rawResult
  };
}
